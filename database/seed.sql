PRAGMA foreign_keys = ON;

CREATE TABLE branches (
  branch_id INTEGER PRIMARY KEY,
  branch_name TEXT NOT NULL,
  region TEXT NOT NULL
);

CREATE TABLE customers (
  customer_id INTEGER PRIMARY KEY,
  customer_name TEXT NOT NULL,
  segment TEXT NOT NULL CHECK (segment IN ('Retail', 'SME', 'Corporate'))
);

CREATE TABLE onboarding_applications (
  application_id INTEGER PRIMARY KEY,
  customer_id INTEGER NOT NULL,
  branch_id INTEGER NOT NULL,
  application_date TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('Approved', 'Rejected', 'Pending')),
  FOREIGN KEY (customer_id) REFERENCES customers(customer_id),
  FOREIGN KEY (branch_id) REFERENCES branches(branch_id)
);

CREATE TABLE transactions (
  transaction_id INTEGER PRIMARY KEY,
  customer_id INTEGER NOT NULL,
  transaction_date TEXT NOT NULL,
  amount REAL NOT NULL,
  FOREIGN KEY (customer_id) REFERENCES customers(customer_id)
);

INSERT INTO branches (branch_id, branch_name, region) VALUES
  (1, 'Central', 'North'), (2, 'Riverside', 'South'),
  (3, 'Harbour', 'East'), (4, 'Garden City', 'West');

INSERT INTO customers (customer_id, customer_name, segment) VALUES
  (1, 'Apex Retail', 'Retail'), (2, 'Green Grove', 'SME'),
  (3, 'Metro Foods', 'Retail'), (4, 'Northstar Logistics', 'SME'),
  (5, 'Prime Holdings', 'Corporate'), (6, 'Bluebird Cafe', 'Retail');

INSERT INTO onboarding_applications (application_id, customer_id, branch_id, application_date, status) VALUES
  (1,1,1,'2025-01-10','Approved'), (2,2,2,'2025-01-18','Rejected'),
  (3,3,3,'2025-02-06','Approved'), (4,4,1,'2025-02-20','Rejected'),
  (5,5,4,'2025-03-04','Approved'), (6,6,2,'2025-03-12','Approved'),
  (7,1,3,'2025-04-08','Approved'), (8,2,2,'2025-04-16','Rejected'),
  (9,3,1,'2025-05-10','Rejected'), (10,4,4,'2025-05-22','Approved'),
  (11,5,3,'2025-06-03','Pending'), (12,6,2,'2025-06-14','Approved');

INSERT INTO transactions (transaction_id, customer_id, transaction_date, amount) VALUES
  (1,1,'2025-06-01',42000), (2,1,'2025-06-10',18000),
  (3,2,'2025-06-03',27000), (4,2,'2025-06-12',33000),
  (5,3,'2025-06-04',51000), (6,3,'2025-06-18',24000),
  (7,4,'2025-06-07',39000), (8,5,'2025-06-09',76000),
  (9,5,'2025-06-20',15000), (10,6,'2025-06-15',12500);
