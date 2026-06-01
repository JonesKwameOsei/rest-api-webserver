import { useState, useEffect } from 'react'
import { fetchStudents, deleteStudent } from './api/students'
import StudentForm from './components/StudentForm'

export default function App() {
  const [students, setStudents] = useState([])
  const [editing, setEditing]   = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [error, setError]       = useState(null)

  const load = () =>
    fetchStudents().then(setStudents).catch(e => setError(e.message))

  useEffect(() => { load() }, [])

  const handleDelete = async (id) => {
    try {
      await deleteStudent(id)
      load()
    } catch (e) {
      setError(e.message)
    }
  }

  const handleFormClose = () => {
    setEditing(null)
    setShowForm(false)
    load()
  }

  return (
    <div style={styles.page}>
      <h1>Student Portal</h1>
      {error && <p style={styles.error}>{error}</p>}

      <button onClick={() => setShowForm(true)} style={{ marginBottom: 16 }}>
        + Add Student
      </button>

      {showForm && <StudentForm student={editing} onClose={handleFormClose} />}

      <table style={styles.table}>
        <thead>
          <tr style={styles.thead}>
            {['ID', 'Name', 'Email', 'Age', 'Actions'].map(h => (
              <th key={h} style={styles.th}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {students.length === 0 ? (
            <tr><td colSpan={5} style={{ ...styles.td, textAlign: 'center' }}>No students found</td></tr>
          ) : students.map(s => (
            <tr key={s.id}>
              <td style={styles.td}>{s.id}</td>
              <td style={styles.td}>{s.name}</td>
              <td style={styles.td}>{s.email}</td>
              <td style={styles.td}>{s.age}</td>
              <td style={styles.td}>
                <button onClick={() => { setEditing(s); setShowForm(true) }} style={{ marginRight: 8 }}>
                  Edit
                </button>
                <button onClick={() => handleDelete(s.id)} style={styles.deleteBtn}>
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

const styles = {
  page:      { maxWidth: 800, margin: '40px auto', fontFamily: 'sans-serif', padding: '0 16px' },
  table:     { width: '100%', borderCollapse: 'collapse' },
  thead:     { background: '#f5f5f5' },
  th:        { padding: '8px 12px', textAlign: 'left', borderBottom: '2px solid #ddd' },
  td:        { padding: '8px 12px', borderBottom: '1px solid #eee' },
  error:     { color: 'red' },
  deleteBtn: { color: 'red', background: 'none', border: 'none', cursor: 'pointer' },
}
