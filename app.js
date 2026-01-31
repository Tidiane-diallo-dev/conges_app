const express = require('express');
const mysql = require('mysql2/promise');
const path = require('path');

const app = express();
/*
   CONFIGURATION
 */
app.use(express.urlencoded({ extended: true }));
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

/* 
    CONNEXION MYSQL (POOL)
*/
const pool = mysql.createPool({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'gestion_conges'
});

/*
EMPLOYÉ (SIMULATION)
*/
const EMPLOYEE_CODE = 'EMP001';
const EMPLOYEE_NAME = 'Amadou Diallo';

/*
FONCTION DURÉE CONGÉ
*/
function calculDuree(start, end) {
    const d1 = new Date(start);
    const d2 = new Date(end);
    return (d2 - d1) / (1000 * 60 * 60 * 24) + 1;
}

/*
1 GET /conges
 */
app.get('/conges', async (req, res) => {
    const [rows] = await pool.query(
        'SELECT * FROM conges WHERE employee_code = ?',
        [EMPLOYEE_CODE]
    );
    res.render('demandes', { conges: rows });
});

/*
2 GET /conges/new
 */
app.get('/conges/new', (req, res) => {
    res.render('form', { conge: null });
});

/*
3 POST /conges
 */
app.post('/conges', async (req, res) => {
    const { start_date, end_date, motif } = req.body;

    if (start_date > end_date) {
        return res.send(" Date de début invalide");
    }

    if (calculDuree(start_date, end_date) > 30) {
        return res.send(" Durée maximale : 30 jours");
    }

    await pool.query(
        `INSERT INTO conges
     (employee_code, employee_name, start_date, end_date, motif, status)
     VALUES (?, ?, ?, ?, ?, 'EN_ATTENTE')`,
        [EMPLOYEE_CODE, EMPLOYEE_NAME, start_date, end_date, motif]
    );

    res.redirect('/conges');
});

/*
   4 GET /conges/:id/edit
*/
app.get('/conges/:id/edit', async (req, res) => {
    const [rows] = await pool.query(
        'SELECT * FROM conges WHERE id = ?',
        [req.params.id]
    );

    if (rows.length === 0 || rows[0].status !== 'EN_ATTENTE') {
        return res.send("Modification interdite");
    }

    res.render('form', { conge: rows[0] });
});

/*
5 POST /conges/:id
*/
app.post('/conges/:id', async (req, res) => {
    const { start_date, end_date, motif } = req.body;

    if (start_date > end_date || calculDuree(start_date, end_date) > 30) {
        return res.send("Données invalides");
    }

    const [rows] = await pool.query(
        'SELECT status FROM conges WHERE id = ?',
        [req.params.id]
    );

    if (rows[0].status !== 'EN_ATTENTE') {
        return res.send(" Modification interdite");
    }

    await pool.query(
        `UPDATE conges
     SET start_date=?, end_date=?, motif=?
     WHERE id=?`,
        [start_date, end_date, motif, req.params.id]
    );

    res.redirect('/conges');
});

/*
6 POST /conges/:id/suprumer
*/
app.post('/conges/:id/delete', async (req, res) => {
    const [rows] = await pool.query(
        'SELECT status FROM conges WHERE id = ?',
        [req.params.id]
    );

    if (rows[0].status !== 'EN_ATTENTE') {
        return res.send(" Suppression interdite");
    }

    await pool.query('DELETE FROM conges WHERE id = ?', [req.params.id]);
    res.redirect('/conges');
});

/*
SERVEUR
*/
app.listen(3000, () => {
    console.log('Serveur lancé : http://localhost:3000/conges');
});
