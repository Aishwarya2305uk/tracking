import { useEffect, useState } from 'react';
import url from './ServerUrl';

const emptyStudent = {
  fullName: '',
  email: '',
  phone: '',
  course: '',
  semester: '',
  age: ''
};

function StudentForm() {
  const [student, setStudent] = useState(emptyStudent);
  const [students, setStudents] = useState([]);
  const [message, setMessage] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const fetchStudents = async () => {
    try {
      const response = await fetch(`${url}/students`);
      if (!response.ok) return;
      const data = await response.json();
      setStudents(data);
    } catch (err) {
      setMessage('Unable to load saved students');
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setStudent((currentStudent) => ({
      ...currentStudent,
      [name]: value
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setIsSaving(true);
    setMessage('');

    try {
      const response = await fetch(`${url}/students`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(student)
      });

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message || 'Unable to save student');
        return;
      }

      setStudent(emptyStudent);
      setMessage('Student saved successfully');
      fetchStudents();
    } catch (err) {
      setMessage('Unable to connect to the backend');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <main className="student_page">
      <section className="signup_container student_form_container">
        <h1>Student Data Form</h1>
        <form onSubmit={handleSubmit}>
          <p>Full Name</p>
          <input
            type="text"
            name="fullName"
            value={student.fullName}
            onChange={handleChange}
            required
          />

          <p>Email</p>
          <input
            type="email"
            name="email"
            value={student.email}
            onChange={handleChange}
            required
          />

          <p>Phone</p>
          <input
            type="tel"
            name="phone"
            value={student.phone}
            onChange={handleChange}
            required
          />

          <p>Course</p>
          <input
            type="text"
            name="course"
            value={student.course}
            onChange={handleChange}
            required
          />

          <p>Semester</p>
          <input
            type="number"
            name="semester"
            min="1"
            max="12"
            value={student.semester}
            onChange={handleChange}
            required
          />

          <p>Age</p>
          <input
            type="number"
            name="age"
            min="1"
            value={student.age}
            onChange={handleChange}
            required
          />

          <button type="submit" disabled={isSaving}>
            {isSaving ? 'Saving...' : 'Save Student'}
          </button>
        </form>

        {message ? <p className="student_form_message">{message}</p> : null}
      </section>

      <section className="student_table_section">
        <h2>Saved Students</h2>
        <div className="student_table_wrap">
          <table className="history_table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Course</th>
                <th>Semester</th>
                <th>Age</th>
              </tr>
            </thead>
            <tbody>
              {students.length === 0 ? (
                <tr>
                  <td colSpan="6">No students saved yet.</td>
                </tr>
              ) : (
                students.map((savedStudent) => (
                  <tr key={savedStudent.studentid}>
                    <td>{savedStudent.fullname}</td>
                    <td>{savedStudent.email}</td>
                    <td>{savedStudent.phone}</td>
                    <td>{savedStudent.course}</td>
                    <td>{savedStudent.semester}</td>
                    <td>{savedStudent.age}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}

export default StudentForm;
