-- Create tables for Track Your Ambulance

CREATE TABLE IF NOT EXISTS users (
    userid SERIAL PRIMARY KEY,
    firstname TEXT NOT NULL,
    lastname TEXT NOT NULL,
    contact TEXT NOT NULL,
    location TEXT NOT NULL,
    rule TEXT NOT NULL,
    gender TEXT NOT NULL,
    age INT NOT NULL
);

CREATE TABLE IF NOT EXISTS userauthentication (
    authid SERIAL PRIMARY KEY,
    userid INT REFERENCES users(userid),
    email TEXT UNIQUE NOT NULL,
    passwd TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS userrequestsambulance (
    requestid SERIAL PRIMARY KEY,
    userid INT REFERENCES users(userid),
    time TEXT NOT NULL,
    location TEXT NOT NULL,
    ambtype TEXT NOT NULL,
    facilities TEXT,
    status TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS ambulance (
    ambulanceid SERIAL PRIMARY KEY,
    driverid INT,
    paramedicid INT,
    noplate TEXT NOT NULL,
    ambulancetype TEXT NOT NULL,
    ambulancefacilities TEXT
);

CREATE TABLE IF NOT EXISTS driver (
    driverid SERIAL PRIMARY KEY,
    userid INT REFERENCES users(userid)
);

CREATE TABLE IF NOT EXISTS paramedic (
    paramedicid SERIAL PRIMARY KEY,
    userid INT REFERENCES users(userid)
);

CREATE TABLE IF NOT EXISTS driveracceptsrequest (
    requestid INT REFERENCES userrequestsambulance(requestid),
    driverid INT
);

CREATE TABLE IF NOT EXISTS donations (
    donationid SERIAL PRIMARY KEY,
    userid INT REFERENCES users(userid),
    amount DECIMAL(10, 2),
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS students (
    studentid SERIAL PRIMARY KEY,
    fullname TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    phone TEXT NOT NULL,
    course TEXT NOT NULL,
    semester INT NOT NULL,
    age INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
