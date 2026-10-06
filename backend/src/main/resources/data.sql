-- ============================================================
--  data.sql  –  Dati iniziali OraPerOra
--  Eseguito automaticamente da Spring Boot al primo avvio.
--  Le password sono in chiaro (solo per scopi didattici).
-- ============================================================

-- Utenti
INSERT INTO utenti (username, password_hash, nome_completo, email, ruolo, attivo, saldo_ore) VALUES
('alice',   'alice123',   'Alice Rossi',    'alice@example.com',   'MEMBRO',     true, 5.0),
('bob',     'bob123',     'Bob Verdi',      'bob@example.com',     'MEMBRO',     true, 5.0),
('carol',   'carol123',   'Carol Bianchi',  'carol@example.com',   'MEMBRO',     true, 5.0),
('mod',     'mod123',     'Mario Moderatore', 'mod@example.com',   'MODERATORE', true, 0.0);

-- Categorie
INSERT INTO categorie (nome, descrizione) VALUES
('Ripetizioni',    'Lezioni private su materie scolastiche o universitarie'),
('Tecnologia',     'Supporto con computer, smartphone, software'),
('Casa e Giardino','Piccole riparazioni, giardinaggio, traslochi'),
('Compagnia',      'Passeggiate, conversazione, accompagnamento'),
('Artigianato',    'Cucito, lavorazione del legno, hobbistica'),
('Lingue',         'Conversazione e traduzione in lingue straniere');

-- Offerte (offerente_id e categoria_id si riferiscono agli ID inseriti sopra)
INSERT INTO offerte (titolo, descrizione, ore_stimate, stato, created_at, offerente_id, categoria_id) VALUES
('Ripetizioni di Matematica',
 'Aiuto per algebra, geometria e analisi, livello liceo e primo anno università.',
 1.5, 'ATTIVA', NOW() - INTERVAL '3 days', 1, 1),

('Configurazione PC e rete Wi-Fi',
 'Installo Windows, driver, configuro router e risolvo problemi di connettività.',
 2.0, 'ATTIVA', NOW() - INTERVAL '2 days', 2, 2),

('Piccole riparazioni domestiche',
 'Montaggio mobili, installazione mensole, sostituzione lampadine.',
 1.0, 'ATTIVA', NOW() - INTERVAL '1 day', 3, 3),

('Conversazione in inglese',
 'Pratica conversazionale per tutti i livelli, anche online.',
 1.0, 'ATTIVA', NOW(), 1, 6),

('Compagnia per passeggiata',
 'Passeggiate pomeridiane in centro o al parco, ottimo per anziani o chi non vuole uscire da solo.',
 1.0, 'ATTIVA', NOW() - INTERVAL '5 days', 2, 4);

-- Transazioni iniziali di benvenuto
INSERT INTO transazioni_ore (ore, tipo, descrizione, timestamp, utente_id) VALUES
(5.0, 'BENVENUTO', 'Credito di benvenuto', NOW() - INTERVAL '10 days', 1),
(5.0, 'BENVENUTO', 'Credito di benvenuto', NOW() - INTERVAL '10 days', 2),
(5.0, 'BENVENUTO', 'Credito di benvenuto', NOW() - INTERVAL '10 days', 3);
