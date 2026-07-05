import sqlite3 from 'sqlite3'
const db = new sqlite3.Database('./db/database.db');

function run(db, sql, params = []) {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function (err) {
      if (err) return reject(err);
      resolve(this); // <-- important
    });
  });
}

function get(db, sql, params = []) {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) return reject(err);
      resolve(rows);
    });
  });
}

// Create domain table
db.serialize(function() {
  db.run(`
    CREATE TABLE IF NOT EXISTS domains (
      id INTEGER PRIMARY KEY,
      name TEXT NOT NULL
    );
  `);
});

// Create relay table
db.serialize(function() {
  db.run(`
    CREATE TABLE IF NOT EXISTS relays (
      id INTEGER PRIMARY KEY,
      name TEXT NOT NULL
    );
  `);
});

export async function getAllRelays(){
    return (await get(
      db,
    'select * from relays;', []
    )).map(obj => obj.name);
}

export async function addRelay(relay) {
  return await run(
    db,
    'insert into relays (name) values (?)',
    [relay.relay_domain]
  )
}

export async function deleteRelay(relay) {
  return await run(
    db,
    'delete from relays where name = (?)',
    [relay]
  )
}


export async function getAllDomains(){
    return (await get(
      db,
    'select * from domains;', []
    )).map(obj => obj.name);
}

export async function addDomain(domain) {
  return await run(
    db,
    'insert into domains (name) values (?)',
    [domain]
  )
}

export async function deleteDomain(domain) {
  return await run(
    db,
    'delete from domains where name = (?)',
    [domain]
  )
}