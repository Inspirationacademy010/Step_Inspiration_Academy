import React, { useState, useEffect, useContext } from 'react';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';
import api, { uploadFile } from '../../api/api';
import { AuthContext } from '../../context/AuthContext';
import './CreateQuestion.css';
import {
  getSubjectsByClass,
  getChaptersBySubject,
  getTopicsByChapter,
} from '../../api/api';

// Superscript conversion map
const superscriptMap = {
  '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴',
  '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹',
  '+': '⁺', '-': '⁻', '=': '⁼', '(': '⁽', ')': '⁾',
  'n': 'ⁿ', 'i': 'ⁱ'
};

const formatSuperscript = (text) => {
  return text.replace(/\^([0-9+\-=()ni]+)/g, (_, exp) =>
    exp.split('').map(char => superscriptMap[char] || char).join('')
  );
};

// Quill toolbar and formats
const quillModules = {
  toolbar: [
    [{ header: [1, 2, false] }],
    ['bold', 'italic', 'underline', 'strike', { script: 'sub' }, { script: 'super' }],
    [{ list: 'ordered' }, { list: 'bullet' }],
    ['link', 'image', 'code-block'],
    ['clean'],
  ],
};

const quillFormats = [
  'header', 'bold', 'italic', 'underline', 'strike',
  'list', 'bullet', 'link', 'image', 'code-block', 'script'
];

const CreateQuestion = () => {
  const { token, user } = useContext(AuthContext);
  const userRole = user?.role || user?.userRole || '';
  const isAdmin = userRole === 'admin';

  // Dynamic data
  const [subjects, setSubjects] = useState([]);
  const [chapters, setChapters] = useState([]);
  const [topics, setTopics] = useState([]);

  // Form state
  const [formData, setFormData] = useState({
    title: '',
    subject: '',
    chapter: '',
    topic: '',
    className: '8th',
  });

  const [steps, setSteps] = useState([{ stepNumber: 1, content: '', hint: '' }]);
  const [useGPT, setUseGPT] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  // File uploads
  const [titleDiagram, setTitleDiagram] = useState(null);
  const [stepImages, setStepImages] = useState([]);

  // Fetch subjects when class changes
  useEffect(() => {
    if (!isAdmin) {
      setSubjects([]);
      setFormData(prev => ({ ...prev, subject: '', chapter: '', topic: '' }));
      setChapters([]);
      setTopics([]);
      return;
    }

    const fetchSubjects = async () => {
      try {
        const data = await getSubjectsByClass(formData.className);
        setSubjects(data || []);
        setFormData(prev => ({ ...prev, subject: '', chapter: '', topic: '' }));
        setChapters([]);
        setTopics([]);
      } catch (error) {
        console.error('Failed to fetch subjects:', error);
        setMessage('❌ Failed to load subjects');
      }
    };

    fetchSubjects();
  }, [formData.className, isAdmin]);

  // Fetch chapters when subject changes
  useEffect(() => {
    if (!isAdmin || !formData.subject) {
      setChapters([]);
      setFormData(prev => ({ ...prev, chapter: '', topic: '' }));
      setTopics([]);
      return;
    }

    const fetchChapters = async () => {
      try {
        const data = await getChaptersBySubject(formData.subject);
        setChapters(data || []);
        setFormData(prev => ({ ...prev, chapter: '', topic: '' }));
        setTopics([]);
      } catch (error) {
        console.error('Failed to fetch chapters:', error);
        setMessage('❌ Failed to load chapters');
      }
    };

    fetchChapters();
  }, [formData.subject, isAdmin]);

  // Fetch topics when chapter changes
  useEffect(() => {
    if (!isAdmin || !formData.chapter) {
      setTopics([]);
      setFormData(prev => ({ ...prev, topic: '' }));
      return;
    }

    const fetchTopics = async () => {
      try {
        const data = await getTopicsByChapter(formData.chapter);
        setTopics(data || []);
        setFormData(prev => ({ ...prev, topic: '' }));
      } catch (error) {
        console.error('Failed to fetch topics:', error);
        setMessage('❌ Failed to load topics');
      }
    };

    fetchTopics();
  }, [formData.chapter, isAdmin]);

  const toTitleCase = (str) =>
    str ? str.toLowerCase().split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ') : '';

  // Handle step changes
  const handleStepChangeQuill = (index, field, value) => {
    if (!isAdmin) return;
    const updatedSteps = [...steps];
    updatedSteps[index][field] = value;
    setSteps(updatedSteps);
  };

  const addStep = () => {
    if (!isAdmin) return;
    setSteps([...steps, { stepNumber: steps.length + 1, content: '', hint: '' }]);
  };

  // File change handlers
  const handleTitleDiagramChange = (e) => {
    const file = e.target.files[0];
    if (file) setTitleDiagram(file);
  };

  const handleStepImageChange = (index, file) => {
    const updatedStepImages = [...stepImages];
    updatedStepImages[index] = file;
    setStepImages(updatedStepImages);
  };

  // Submit form
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isAdmin) {
      setMessage('❌ Access denied. Only admins can create questions.');
      return;
    }

    setLoading(true);
    setMessage('');

    try {
      const normalizedFormData = {
        ...formData,
        title: formData.title.trim(),
        className: toTitleCase(formData.className),
      };

      const endpoint = useGPT
        ? '/admin/create-question/gpt'
        : '/admin/create-question/manual';

      // Upload images if provided
      const payload = useGPT
        ? {
            title: normalizedFormData.title,
            subjectId: normalizedFormData.subject,
            chapterId: normalizedFormData.chapter,
            topicId: normalizedFormData.topic,
            className: normalizedFormData.className,
            titleDiagram: titleDiagram ? await uploadFile(titleDiagram) : null,
          }
        : {
            ...normalizedFormData,
            steps: await Promise.all(
              steps.map(async (step, idx) => {
                const stepImageData = stepImages[idx] ? await uploadFile(stepImages[idx]) : null;
                return { ...step, stepImage: stepImageData };
              })
            ),
            titleDiagram: titleDiagram ? await uploadFile(titleDiagram) : null,
          };

      await api.post(endpoint, payload, { headers: { Authorization: `Bearer ${token}` } });

      setMessage('✅ Question created successfully!');
      setFormData({ title: '', subject: '', chapter: '', topic: '', className: '8th' });
      setSteps([{ stepNumber: 1, content: '', hint: '' }]);
      setTitleDiagram(null);
      setStepImages([]);
      setChapters([]);
      setTopics([]);
      setSubjects([]);
    } catch (err) {
      console.error(err);
      setMessage('❌ Failed to create question');
    } finally {
      setLoading(false);
    }
  };

  if (!isAdmin) {
    return (
      <div className="create-question-container">
        <h1>Create Question</h1>
        <p style={{ color: 'red', fontWeight: 'bold' }}>
          ❌ Access Denied: You do not have permission to create questions.
        </p>
      </div>
    );
  }

  return (
    <div className="create-question-container">
      <h1>
        Create Question {useGPT ? <span className="gpt-label">(GPT Assisted)</span> : '(Manual)'}
      </h1>

      <label className="checkbox-label">
        <input
          type="checkbox"
          checked={useGPT}
          onChange={() => setUseGPT(!useGPT)}
          disabled={!isAdmin}
        />
        Use GPT for Step Generation
      </label>

      <form onSubmit={handleSubmit} className="question-form">
        {/* Title as Rich Text */}
        <div className="form-field">
          <label>Title:</label>
          <ReactQuill
            value={formData.title}
            onChange={(val) =>
              setFormData({ ...formData, title: formatSuperscript(val) })
            }
            modules={quillModules}
            formats={quillFormats}
            readOnly={!isAdmin}
          />
        </div>

        <div className="form-field">
          <label>Title Diagram (optional):</label>
          <input
            type="file"
            accept="image/*"
            onChange={handleTitleDiagramChange}
            disabled={!isAdmin}
          />
        </div>

        <div className="form-field">
          <label>Class:</label>
          <select
            name="className"
            value={formData.className}
            onChange={(e) =>
              setFormData({ ...formData, className: e.target.value, subject: '', chapter: '', topic: '' })
            }
            disabled={!isAdmin}
          >
            <option value="8th">8th</option>
            <option value="9th">9th</option>
            <option value="10th">10th</option>
            <option value="11th">11th</option>
            <option value="12th">12th</option>
          </select>
        </div>

        <div className="form-field">
          <label>Subject:</label>
          <select
            name="subject"
            value={formData.subject}
            onChange={(e) =>
              setFormData({ ...formData, subject: e.target.value, chapter: '', topic: '' })
            }
            disabled={!isAdmin || !subjects.length}
            required
          >
            <option value="">Select Subject</option>
            {subjects.map((sub) => (
              <option key={sub._id} value={sub._id}>{sub.name}</option>
            ))}
          </select>
        </div>

        <div className="form-field">
          <label>Chapter:</label>
          <select
            name="chapter"
            value={formData.chapter}
            onChange={(e) =>
              setFormData({ ...formData, chapter: e.target.value, topic: '' })
            }
            disabled={!isAdmin || !chapters.length}
            required
          >
            <option value="">Select Chapter</option>
            {chapters.map((ch) => (
              <option key={ch._id} value={ch._id}>{ch.name}</option>
            ))}
          </select>
        </div>

        <div className="form-field">
          <label>Topic:</label>
          <select
            name="topic"
            value={formData.topic}
            onChange={(e) =>
              setFormData({ ...formData, topic: e.target.value })
            }
            disabled={!isAdmin || !topics.length}
            required
          >
            <option value="">Select Topic</option>
            {topics.map((top) => (
              <option key={top._id} value={top._id}>{top.name}</option>
            ))}
          </select>
        </div>

        {!useGPT && steps.map((step, idx) => (
          <div key={idx} className="step-container">
            <h3>Step {idx + 1}</h3>
            <ReactQuill
              value={step.content}
              onChange={(val) => handleStepChangeQuill(idx, 'content', formatSuperscript(val))}
              modules={quillModules}
              formats={quillFormats}
              readOnly={!isAdmin}
            />

            <label>Step Hint (optional):</label>
            <ReactQuill
              value={step.hint}
              onChange={(val) => handleStepChangeQuill(idx, 'hint', formatSuperscript(val))}
              modules={quillModules}
              formats={quillFormats}
              readOnly={!isAdmin}
            />

            <label>Step Image (optional):</label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => handleStepImageChange(idx, e.target.files[0])}
              disabled={!isAdmin}
            />
          </div>
        ))}

        {!useGPT && (
          <button type="button" onClick={addStep} className="add-step-btn" disabled={!isAdmin}>
            ➕ Add Step
          </button>
        )}

        <button type="submit" disabled={loading}>
          {loading ? 'Creating...' : 'Create Question'}
        </button>

        {message && <p className="message">{message}</p>}
      </form>
    </div>
  );
};

export default CreateQuestion;
