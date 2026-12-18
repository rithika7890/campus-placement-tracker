import { useState } from 'react';
import Modal from './Modal.jsx';
import { createApplication, updateApplication } from '../api/applications.js';
import { getErrorMessage } from '../api/client.js';
import { STATUSES, toInputDate, todayInput } from '../utils/format.js';

const LIMITS = { companyName: 100, jobRole: 100, location: 100, notes: 1000 };

// Mirrors the backend rules so users get instant feedback.
// The server still validates everything again.
function validate(v) {
  const e = {};
  if (!v.companyName.trim()) e.companyName = 'Company name is required';
  if (!v.jobRole.trim()) e.jobRole = 'Job role is required';
  if (!v.location.trim()) e.location = 'Location is required';
  if (!v.applicationDate) e.applicationDate = 'Application date is required';
  if (v.deadline && v.applicationDate && v.deadline < v.applicationDate) {
    e.deadline = 'Deadline cannot be before the application date';
  }
  Object.keys(LIMITS).forEach((k) => {
    if (v[k].length > LIMITS[k]) e[k] = `Must be at most ${LIMITS[k]} characters`;
  });
  return e;
}

function Field({ label, error, children }) {
  return (
    <label className={`field${error ? ' field--error' : ''}`}>
      <span>{label}</span>
      {children}
      {error && <em className="field__error">{error}</em>}
    </label>
  );
}

export default function ApplicationForm({ application, onClose, onSaved }) {
  const editing = Boolean(application);
  const [values, setValues] = useState({
    companyName: application?.companyName ?? '',
    jobRole: application?.jobRole ?? '',
    location: application?.location ?? '',
    applicationDate: toInputDate(application?.applicationDate) || todayInput(),
    deadline: toInputDate(application?.deadline),
    status: application?.status ?? 'Applied',
    notes: application?.notes ?? '',
  });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const set = (key) => (e) => setValues((v) => ({ ...v, [key]: e.target.value }));

  async function handleSubmit(e) {
    e.preventDefault();
    const found = validate(values);
    setErrors(found);
    setFormError('');
    if (Object.keys(found).length) return;

    setSaving(true);
    try {
      if (editing) await updateApplication(application._id, values);
      else await createApplication(values);
      onSaved(editing ? 'Application updated' : 'Application added');
    } catch (err) {
      const { message, fieldErrors } = getErrorMessage(err);
      setErrors(fieldErrors);
      setFormError(message);
      setSaving(false);
    }
  }

  return (
    <Modal title={editing ? 'Edit application' : 'Add application'} onClose={onClose}>
      <form onSubmit={handleSubmit} noValidate className="form">
        {formError && <div className="banner banner--error" role="alert">{formError}</div>}

        <div className="form__row">
          <Field label="Company name *" error={errors.companyName}>
            <input value={values.companyName} onChange={set('companyName')} maxLength={LIMITS.companyName + 20} autoFocus />
          </Field>
          <Field label="Job role *" error={errors.jobRole}>
            <input value={values.jobRole} onChange={set('jobRole')} />
          </Field>
        </div>

        <div className="form__row">
          <Field label="Location *" error={errors.location}>
            <input value={values.location} onChange={set('location')} />
          </Field>
          <Field label="Status" error={errors.status}>
            <select value={values.status} onChange={set('status')}>
              {STATUSES.map((s) => <option key={s}>{s}</option>)}
            </select>
          </Field>
        </div>

        <div className="form__row">
          <Field label="Application date *" error={errors.applicationDate}>
            <input type="date" value={values.applicationDate} onChange={set('applicationDate')} />
          </Field>
          <Field label="Deadline" error={errors.deadline}>
            <input type="date" value={values.deadline} onChange={set('deadline')} />
          </Field>
        </div>

        <Field label="Notes" error={errors.notes}>
          <textarea rows={3} value={values.notes} onChange={set('notes')} />
        </Field>

        <footer className="form__actions">
          <button type="button" className="btn" onClick={onClose} disabled={saving}>Cancel</button>
          <button type="submit" className="btn btn--primary" disabled={saving}>
            {saving ? 'Saving…' : editing ? 'Save changes' : 'Add application'}
          </button>
        </footer>
      </form>
    </Modal>
  );
}
