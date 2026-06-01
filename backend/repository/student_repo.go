package repository

import (
	"database/sql"

	"github.com/JonesKwameOsei/rest-api-webserver/backend/models"
)

type StudentRepository struct {
	db *sql.DB
}

func NewStudentRepository(db *sql.DB) *StudentRepository {
	return &StudentRepository{db: db}
}

func (r *StudentRepository) Create(req models.CreateStudentRequest) (*models.Student, error) {
	const q = `
		INSERT INTO students (name, email, age, created_at, updated_at)
		VALUES ($1, $2, $3, NOW(), NOW())
		RETURNING id, name, email, age, created_at, updated_at`

	var s models.Student
	err := r.db.QueryRow(q, req.Name, req.Email, req.Age).Scan(
		&s.ID, &s.Name, &s.Email, &s.Age, &s.CreatedAt, &s.UpdatedAt,
	)
	return &s, err
}

func (r *StudentRepository) GetAll() ([]models.Student, error) {
	const q = `SELECT id, name, email, age, created_at, updated_at FROM students ORDER BY id`

	rows, err := r.db.Query(q)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var students []models.Student
	for rows.Next() {
		var s models.Student
		if err := rows.Scan(&s.ID, &s.Name, &s.Email, &s.Age, &s.CreatedAt, &s.UpdatedAt); err != nil {
			return nil, err
		}
		students = append(students, s)
	}
	return students, rows.Err()
}

func (r *StudentRepository) GetByID(id int64) (*models.Student, error) {
	const q = `SELECT id, name, email, age, created_at, updated_at FROM students WHERE id = $1`

	var s models.Student
	err := r.db.QueryRow(q, id).Scan(&s.ID, &s.Name, &s.Email, &s.Age, &s.CreatedAt, &s.UpdatedAt)
	if err == sql.ErrNoRows {
		return nil, nil
	}
	return &s, err
}

func (r *StudentRepository) Update(id int64, req models.UpdateStudentRequest) (*models.Student, error) {
	const q = `
		UPDATE students
		SET name = $1, email = $2, age = $3, updated_at = NOW()
		WHERE id = $4
		RETURNING id, name, email, age, created_at, updated_at`

	var s models.Student
	err := r.db.QueryRow(q, req.Name, req.Email, req.Age, id).Scan(
		&s.ID, &s.Name, &s.Email, &s.Age, &s.CreatedAt, &s.UpdatedAt,
	)
	if err == sql.ErrNoRows {
		return nil, nil
	}
	return &s, err
}

func (r *StudentRepository) Delete(id int64) (bool, error) {
	const q = `DELETE FROM students WHERE id = $1`
	result, err := r.db.Exec(q, id)
	if err != nil {
		return false, err
	}
	n, err := result.RowsAffected()
	return n > 0, err
}
