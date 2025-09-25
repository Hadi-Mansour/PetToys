import { existsSync } from 'fs';
import sqlite3 from 'sqlite3';
import { open } from 'sqlite';

// Check if the database file exists
const IS_NEW = !existsSync(process.env.DB_FILE);

const createDatabase = async (connectionPromise) => {
    let connection = await connectionPromise;

    // Create tables
    await connection.exec(`
        CREATE TABLE IF NOT EXISTS type_utilisateur(
            id_type_utilisateur INTEGER PRIMARY KEY,
            nom TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS etat_commande(
            id_etat_commande INTEGER PRIMARY KEY,
            nom TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS produit(
            id_produit INTEGER PRIMARY KEY,
            nom TEXT,
            chemin_image TEXT,
            prix REAL
        );

        CREATE TABLE IF NOT EXISTS utilisateur(
            id_utilisateur INTEGER PRIMARY KEY,
            id_type_utilisateur INTEGER,
            courriel TEXT,
            mot_de_passe TEXT,
            prenom TEXT,
            nom TEXT,
            FOREIGN KEY(id_type_utilisateur) REFERENCES type_utilisateur(id_type_utilisateur)
        );

        CREATE TABLE IF NOT EXISTS commande(
            id_commande INTEGER PRIMARY KEY,
            id_utilisateur INTEGER,
            id_etat_commande INTEGER,
            date INTEGER,
            FOREIGN KEY(id_utilisateur) REFERENCES utilisateur(id_utilisateur),
            FOREIGN KEY(id_etat_commande) REFERENCES etat_commande(id_etat_commande)
        );

        CREATE TABLE IF NOT EXISTS commande_produit(
            id_commande INTEGER,
            id_produit INTEGER,
            quantite INTEGER,
            PRIMARY KEY(id_commande, id_produit),
            FOREIGN KEY(id_commande) REFERENCES commande(id_commande),
            FOREIGN KEY(id_produit) REFERENCES produit(id_produit)
        );

        INSERT INTO type_utilisateur(nom) VALUES('client');
        INSERT INTO type_utilisateur(nom) VALUES('administrateur');

        INSERT INTO etat_commande(nom) VALUES('panier');
        INSERT INTO etat_commande(nom) VALUES('cuisine');
        INSERT INTO etat_commande(nom) VALUES('livraison');
        INSERT INTO etat_commande(nom) VALUES('terminée');

        INSERT INTO utilisateur(id_type_utilisateur, courriel, mot_de_passe, prenom, nom)
        VALUES(1, 'test@test.com', 'Test1234', 'Test', 'Test');
    `);

    // Insert sample menu items
    await connection.exec(`
        INSERT INTO produit (nom, chemin_image, prix) VALUES 
            ('Quatre Fromages', './img/FourCheese.jpg', 13.50),
            ('Hawaïenne', './img/Hawaiian.jpg', 12.00),
            ('BBQ Chicken', './img/BBQChicken.jpg', 14.00),
            ('Buffalo', './img/Buffalo.jpg', 13.75),
            ('Le Parisien', './img/Parisien.jpg', 10.50),
            ('Panini Pesto', './img/PaniniPesto.jpg', 11.00),
            ('Wrap César', './img/WrapCesar.jpg', 9.75),
            ('Le Végétarien', './img/Vegetarien.jpg', 9.00);
    `);

    return connection;
};

// Open the database file
let connectionPromise = open({
    filename: process.env.DB_FILE,
    driver: sqlite3.Database
});

// Create database and insert test data if the database file doesn't exist
if (IS_NEW) {
    connectionPromise = createDatabase(connectionPromise);
}

export default connectionPromise;