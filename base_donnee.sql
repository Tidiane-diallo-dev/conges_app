create database if not exists gestion_conges;
USE gestion_conges;

create table conges (
  id int auto_increment primary key,
  employee_code varchar(50),
  employee_name varchar(100),
  start_date date,
  end_date date,
  motif varchar(255),
  status varchar(20)
);
