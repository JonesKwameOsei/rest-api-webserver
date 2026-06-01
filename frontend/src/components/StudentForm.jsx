import { useState } from 'react'
import { createStudent, updateStudent } from '../api/students'

export default function StudentForm({ student, onClose }) {
  const [form, setForm] = useState({
    name:  student?.name  ?? '',
    email: student?.email ?? '',
    age:   student?.age   ?? '',
  })
  const [error, setError] = useState(null)

  const handleChange = (e) =>
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError(null)
    try {
      const data = { ...form, age: Number(form.age) }
      if (student) {
        await updateStudent(student.id, data)
      } else {
        await createStudent(data)
      }
      onClose()
    } catch (e) {
      setError(e.message)
    }
  }

  return (
    <div style={styles.card}>
      <h2>{student ? 'Edit Student' : 'Add Student'}</h2>
      {error && <p style={styles.error}>{error}</p>}
      <form onSubmit={handleSubmit}>
        {[
          { label: 'Name',  name: 'name',  type: 'text'   },
          { label: 'Email', name: 'email', type: 'email'  },
          { label: 'Age',   name: 'age',   type: 'number' },
        ].map(({ label, name, type }) => (
          <div key={name} style={styles.field}>
            <label>{label}</label>
            <input
              name={name}
              type={type}
              value={form[name]}
              onChange={handleChange}
              min={type === 'number' ? 1 : undefined}
              max={type === 'number' ? 150 : undefined}
              required
              style={styles.input}
            />
          </div>
        ))}
        <button type="submit">{student ? 'Update' : 'Create'}</button>
        <button type="button" onClick={onClose} style={{ marginLeft: 8 }}>Cancel</button>
      </form>
    </div>
  )
}

const styles = {
  card:  { border: '1px solid #ddd', padding: 24, borderRadius: 8, marginBottom: 24 },
  field: { marginBottom: 12 },
  input: { display: 'block', width: '100%', padding: '6px 8px', marginTop: 4, boxSizing: 'border-box' },
  error: { color: 'red' },
}
