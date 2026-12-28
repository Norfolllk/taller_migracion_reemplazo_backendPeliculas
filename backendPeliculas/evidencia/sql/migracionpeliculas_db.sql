-- Database: migracionpeliculas_db

-- DROP DATABASE IF EXISTS migracionpeliculas_db;

CREATE DATABASE migracionpeliculas_db
    WITH
    OWNER = postgres
    ENCODING = 'UTF8'
    LC_COLLATE = 'Spanish_Spain.1252'
    LC_CTYPE = 'Spanish_Spain.1252'
    LOCALE_PROVIDER = 'libc'
    TABLESPACE = pg_default
    CONNECTION LIMIT = -1
    IS_TEMPLATE = False;