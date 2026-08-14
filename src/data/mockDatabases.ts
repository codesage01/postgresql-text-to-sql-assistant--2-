import { DatabaseSchema } from '../types';

export const MOCK_DATABASES: DatabaseSchema[] = [
  {
    id: 'ecommerce_db',
    name: 'E-Commerce Store (PostgreSQL)',
    description: 'PostgreSQL database for an online retail store with customers, products, orders, reviews, and categories.',
    suggestedPrompts: [
      'What are our top 5 revenue generating products this month?',
      'Show me monthly revenue breakdown by customer tier for 2026',
      'List customers who placed more than 3 orders but left negative reviews',
      'Calculate average order value and total order count per category',
      'Which products are currently low in stock (less than 20 units) and have pending orders?'
    ],
    tables: [
      {
        name: 'users',
        description: 'Customer profiles and registration details',
        rowCount: 1250,
        columns: [
          { name: 'id', type: 'INTEGER', isPrimaryKey: true, description: 'Unique user identifier' },
          { name: 'name', type: 'VARCHAR(100)', description: 'Full customer name' },
          { name: 'email', type: 'VARCHAR(150)', description: 'Customer email address' },
          { name: 'tier', type: 'VARCHAR(20)', description: 'Membership tier: Standard, Gold, VIP' },
          { name: 'created_at', type: 'TIMESTAMP', description: 'Account creation timestamp' },
          { name: 'city', type: 'VARCHAR(50)', description: 'Customer city' },
          { name: 'country', type: 'VARCHAR(50)', description: 'Customer country' }
        ],
        sampleData: [
          { id: 1, name: 'Alice Smith', email: 'alice@example.com', tier: 'VIP', created_at: '2025-01-15 10:30:00', city: 'New York', country: 'USA' },
          { id: 2, name: 'Bob Johnson', email: 'bob@example.com', tier: 'Gold', created_at: '2025-03-22 14:15:00', city: 'London', country: 'UK' },
          { id: 3, name: 'Charlie Brown', email: 'charlie@example.com', tier: 'Standard', created_at: '2025-06-10 09:00:00', city: 'Toronto', country: 'Canada' },
          { id: 4, name: 'Diana Prince', email: 'diana@example.com', tier: 'VIP', created_at: '2025-08-01 11:45:00', city: 'Seattle', country: 'USA' },
          { id: 5, name: 'Evan Wright', email: 'evan@example.com', tier: 'Standard', created_at: '2026-01-05 16:20:00', city: 'Sydney', country: 'Australia' }
        ]
      },
      {
        name: 'categories',
        description: 'Product categories and department hierarchies',
        rowCount: 8,
        columns: [
          { name: 'id', type: 'INTEGER', isPrimaryKey: true },
          { name: 'name', type: 'VARCHAR(50)' },
          { name: 'description', type: 'TEXT' }
        ],
        sampleData: [
          { id: 101, name: 'Electronics', description: 'Gadgets, computers, and audio gear' },
          { id: 102, name: 'Apparel', description: 'Clothing, shoes, and accessories' },
          { id: 103, name: 'Home & Kitchen', description: 'Appliances, furniture, and kitchenware' },
          { id: 104, name: 'Books & Stationery', description: 'Physical books, journals, and office supplies' }
        ]
      },
      {
        name: 'products',
        description: 'Inventory items, prices, and stock count',
        rowCount: 340,
        columns: [
          { name: 'id', type: 'INTEGER', isPrimaryKey: true },
          { name: 'name', type: 'VARCHAR(150)' },
          { name: 'category_id', type: 'INTEGER', isForeignKey: true, references: 'categories(id)' },
          { name: 'price', type: 'NUMERIC(10,2)' },
          { name: 'stock_quantity', type: 'INTEGER' },
          { name: 'rating', type: 'NUMERIC(3,2)' }
        ],
        sampleData: [
          { id: 501, name: 'Wireless Noise-Canceling Headphones', category_id: 101, price: 249.99, stock_quantity: 42, rating: 4.8 },
          { id: 502, name: 'Ergonomic Mechanical Keyboard', category_id: 101, price: 129.50, stock_quantity: 15, rating: 4.6 },
          { id: 503, name: 'Organic Cotton Hoodie', category_id: 102, price: 65.00, stock_quantity: 88, rating: 4.3 },
          { id: 504, name: 'Smart Stainless Steel Kettle', category_id: 103, price: 89.99, stock_quantity: 12, rating: 4.7 },
          { id: 505, name: 'Data Engineering Principles Book', category_id: 104, price: 45.00, stock_quantity: 110, rating: 4.9 }
        ]
      },
      {
        name: 'orders',
        description: 'Customer transactions, status, and shipping information',
        rowCount: 2890,
        columns: [
          { name: 'id', type: 'INTEGER', isPrimaryKey: true },
          { name: 'user_id', type: 'INTEGER', isForeignKey: true, references: 'users(id)' },
          { name: 'total_amount', type: 'NUMERIC(10,2)' },
          { name: 'status', type: 'VARCHAR(20)', description: 'completed, pending, shipped, cancelled' },
          { name: 'order_date', type: 'TIMESTAMP' },
          { name: 'shipping_city', type: 'VARCHAR(50)' }
        ],
        sampleData: [
          { id: 1001, user_id: 1, total_amount: 379.49, status: 'completed', order_date: '2026-08-01 09:12:00', shipping_city: 'New York' },
          { id: 1002, user_id: 2, total_amount: 129.50, status: 'completed', order_date: '2026-08-02 11:30:00', shipping_city: 'London' },
          { id: 1003, user_id: 1, total_amount: 65.00, status: 'completed', order_date: '2026-08-05 15:45:00', shipping_city: 'New York' },
          { id: 1004, user_id: 4, total_amount: 249.99, status: 'pending', order_date: '2026-08-10 18:20:00', shipping_city: 'Seattle' },
          { id: 1005, user_id: 3, total_amount: 134.99, status: 'shipped', order_date: '2026-08-11 14:00:00', shipping_city: 'Toronto' }
        ]
      },
      {
        name: 'order_items',
        description: 'Individual line items inside each order',
        rowCount: 6400,
        columns: [
          { name: 'id', type: 'INTEGER', isPrimaryKey: true },
          { name: 'order_id', type: 'INTEGER', isForeignKey: true, references: 'orders(id)' },
          { name: 'product_id', type: 'INTEGER', isForeignKey: true, references: 'products(id)' },
          { name: 'quantity', type: 'INTEGER' },
          { name: 'unit_price', type: 'NUMERIC(10,2)' }
        ],
        sampleData: [
          { id: 2001, order_id: 1001, product_id: 501, quantity: 1, unit_price: 249.99 },
          { id: 2002, order_id: 1001, product_id: 502, quantity: 1, unit_price: 129.50 },
          { id: 2003, order_id: 1002, product_id: 502, quantity: 1, unit_price: 129.50 },
          { id: 2004, order_id: 1003, product_id: 503, quantity: 1, unit_price: 65.00 }
        ]
      },
      {
        name: 'reviews',
        description: 'Customer product ratings and feedback text',
        rowCount: 850,
        columns: [
          { name: 'id', type: 'INTEGER', isPrimaryKey: true },
          { name: 'product_id', type: 'INTEGER', isForeignKey: true, references: 'products(id)' },
          { name: 'user_id', type: 'INTEGER', isForeignKey: true, references: 'users(id)' },
          { name: 'rating', type: 'INTEGER' },
          { name: 'comment', type: 'TEXT' },
          { name: 'created_at', type: 'TIMESTAMP' }
        ],
        sampleData: [
          { id: 3001, product_id: 501, user_id: 1, rating: 5, comment: 'Outstanding sound quality and comfort!', created_at: '2026-08-03 10:00:00' },
          { id: 3002, product_id: 502, user_id: 2, rating: 4, comment: 'Tactile switches feel great for coding.', created_at: '2026-08-04 12:15:00' },
          { id: 3003, product_id: 504, user_id: 5, rating: 2, comment: 'Boils fast but cord is slightly short.', created_at: '2026-07-20 09:30:00' }
        ]
      }
    ]
  },
  {
    id: 'saas_billing_db',
    name: 'SaaS Analytics & Billing (PostgreSQL)',
    description: 'PostgreSQL schema for B2B SaaS metric tracking: accounts, subscriptions, MRR, usage, and tickets.',
    suggestedPrompts: [
      'Calculate Monthly Recurring Revenue (MRR) by plan tier for active subscriptions',
      'Show churn rate by organization size over the past 3 quarters',
      'Which accounts are approaching their API usage quota limit (>85% used)?',
      'List top 10 highest value enterprise organizations with open urgent support tickets',
      'Compare average resolution time for support tickets by subscription plan'
    ],
    tables: [
      {
        name: 'organizations',
        description: 'B2B Client account profiles and workspace details',
        rowCount: 420,
        columns: [
          { name: 'id', type: 'INTEGER', isPrimaryKey: true },
          { name: 'name', type: 'VARCHAR(120)' },
          { name: 'industry', type: 'VARCHAR(50)' },
          { name: 'employee_count', type: 'INTEGER' },
          { name: 'joined_date', type: 'DATE' },
          { name: 'country', type: 'VARCHAR(50)' }
        ],
        sampleData: [
          { id: 10, name: 'Acme Health Tech', industry: 'Healthcare', employee_count: 250, joined_date: '2024-02-10', country: 'USA' },
          { id: 11, name: 'Fintech Solutions Ltd', industry: 'Finance', employee_count: 80, joined_date: '2024-06-15', country: 'UK' },
          { id: 12, name: 'DataGrid Systems', industry: 'Technology', employee_count: 500, joined_date: '2023-11-01', country: 'Germany' },
          { id: 13, name: 'Global Logistics Inc', industry: 'Logistics', employee_count: 1200, joined_date: '2025-01-20', country: 'USA' }
        ]
      },
      {
        name: 'plans',
        description: 'Available SaaS pricing tiers and features',
        rowCount: 4,
        columns: [
          { name: 'id', type: 'INTEGER', isPrimaryKey: true },
          { name: 'plan_name', type: 'VARCHAR(50)' },
          { name: 'monthly_price', type: 'NUMERIC(10,2)' },
          { name: 'api_rate_limit', type: 'INTEGER' }
        ],
        sampleData: [
          { id: 1, plan_name: 'Starter', monthly_price: 49.00, api_rate_limit: 10000 },
          { id: 2, plan_name: 'Growth', monthly_price: 199.00, api_rate_limit: 100000 },
          { id: 3, plan_name: 'Enterprise', monthly_price: 999.00, api_rate_limit: 1000000 }
        ]
      },
      {
        name: 'subscriptions',
        description: 'Active, paused, or churned account subscriptions',
        rowCount: 510,
        columns: [
          { name: 'id', type: 'INTEGER', isPrimaryKey: true },
          { name: 'org_id', type: 'INTEGER', isForeignKey: true, references: 'organizations(id)' },
          { name: 'plan_id', type: 'INTEGER', isForeignKey: true, references: 'plans(id)' },
          { name: 'status', type: 'VARCHAR(20)', description: 'active, past_due, cancelled' },
          { name: 'current_period_start', type: 'DATE' },
          { name: 'current_period_end', type: 'DATE' },
          { name: 'monthly_recurring_revenue', type: 'NUMERIC(10,2)' }
        ],
        sampleData: [
          { id: 101, org_id: 10, plan_id: 3, status: 'active', current_period_start: '2026-08-01', current_period_end: '2026-09-01', monthly_recurring_revenue: 999.00 },
          { id: 102, org_id: 11, plan_id: 2, status: 'active', current_period_start: '2026-08-05', current_period_end: '2026-09-05', monthly_recurring_revenue: 199.00 },
          { id: 103, org_id: 12, plan_id: 3, status: 'active', current_period_start: '2026-08-01', current_period_end: '2026-09-01', monthly_recurring_revenue: 999.00 },
          { id: 104, org_id: 13, plan_id: 2, status: 'past_due', current_period_start: '2026-07-15', current_period_end: '2026-08-15', monthly_recurring_revenue: 199.00 }
        ]
      },
      {
        name: 'feature_usage',
        description: 'Monthly API metrics and computational consumption',
        rowCount: 1800,
        columns: [
          { name: 'id', type: 'INTEGER', isPrimaryKey: true },
          { name: 'org_id', type: 'INTEGER', isForeignKey: true, references: 'organizations(id)' },
          { name: 'month_year', type: 'VARCHAR(7)', description: 'Format: YYYY-MM' },
          { name: 'api_calls_count', type: 'INTEGER' },
          { name: 'storage_used_gb', type: 'NUMERIC(8,2)' }
        ],
        sampleData: [
          { id: 301, org_id: 10, month_year: '2026-08', api_calls_count: 850000, storage_used_gb: 340.50 },
          { id: 302, org_id: 11, month_year: '2026-08', api_calls_count: 92000, storage_used_gb: 45.20 },
          { id: 303, org_id: 12, month_year: '2026-08', api_calls_count: 620000, storage_used_gb: 890.10 }
        ]
      }
    ]
  },
  {
    id: 'hr_payroll_db',
    name: 'HR & Payroll Management (PostgreSQL)',
    description: 'PostgreSQL workforce database covering departments, employees, salary bands, performance metrics, and attendance.',
    suggestedPrompts: [
      'Calculate average salary and total payroll burden per department',
      'List employees with top performance scores who are currently below department average salary',
      'Show department headcount distribution and remote work ratio',
      'Find employees hired in the last 6 months with upcoming performance reviews',
      'Identify departments with the highest overtime hours in Q2 2026'
    ],
    tables: [
      {
        name: 'departments',
        description: 'Company divisions and office locations',
        rowCount: 6,
        columns: [
          { name: 'id', type: 'INTEGER', isPrimaryKey: true },
          { name: 'dept_name', type: 'VARCHAR(80)' },
          { name: 'location', type: 'VARCHAR(60)' },
          { name: 'budget', type: 'NUMERIC(12,2)' }
        ],
        sampleData: [
          { id: 1, dept_name: 'Engineering', location: 'San Francisco, CA', budget: 4500000.00 },
          { id: 2, dept_name: 'Product & Design', location: 'New York, NY', budget: 1800000.00 },
          { id: 3, dept_name: 'Sales & BD', location: 'Austin, TX', budget: 3200000.00 },
          { id: 4, dept_name: 'Customer Success', location: 'Chicago, IL', budget: 1200000.00 }
        ]
      },
      {
        name: 'employees',
        description: 'Staff directory, job titles, and hire dates',
        rowCount: 180,
        columns: [
          { name: 'id', type: 'INTEGER', isPrimaryKey: true },
          { name: 'first_name', type: 'VARCHAR(50)' },
          { name: 'last_name', type: 'VARCHAR(50)' },
          { name: 'email', type: 'VARCHAR(120)' },
          { name: 'job_title', type: 'VARCHAR(100)' },
          { name: 'dept_id', type: 'INTEGER', isForeignKey: true, references: 'departments(id)' },
          { name: 'hire_date', type: 'DATE' },
          { name: 'is_remote', type: 'BOOLEAN' }
        ],
        sampleData: [
          { id: 1001, first_name: 'Sarah', last_name: 'Conner', email: 'sarah.c@company.com', job_title: 'Principal Staff Engineer', dept_id: 1, hire_date: '2021-04-12', is_remote: true },
          { id: 1002, first_name: 'Marcus', last_name: 'Vance', email: 'marcus.v@company.com', job_title: 'Senior Product Manager', dept_id: 2, hire_date: '2022-09-01', is_remote: false },
          { id: 1003, first_name: 'Elena', last_name: 'Rostova', email: 'elena.r@company.com', job_title: 'Account Executive', dept_id: 3, hire_date: '2023-02-15', is_remote: true },
          { id: 1004, first_name: 'David', last_name: 'Kim', email: 'david.k@company.com', job_title: 'DevOps Lead', dept_id: 1, hire_date: '2024-01-10', is_remote: false }
        ]
      },
      {
        name: 'salaries',
        description: 'Compensation, bonuses, and effective dates',
        rowCount: 210,
        columns: [
          { name: 'id', type: 'INTEGER', isPrimaryKey: true },
          { name: 'employee_id', type: 'INTEGER', isForeignKey: true, references: 'employees(id)' },
          { name: 'base_salary', type: 'NUMERIC(10,2)' },
          { name: 'bonus', type: 'NUMERIC(10,2)' },
          { name: 'effective_date', type: 'DATE' }
        ],
        sampleData: [
          { id: 5001, employee_id: 1001, base_salary: 195000.00, bonus: 25000.00, effective_date: '2026-01-01' },
          { id: 5002, employee_id: 1002, base_salary: 155000.00, bonus: 18000.00, effective_date: '2026-01-01' },
          { id: 5003, employee_id: 1003, base_salary: 120000.00, bonus: 45000.00, effective_date: '2026-01-01' },
          { id: 5004, employee_id: 1004, base_salary: 165000.00, bonus: 15000.00, effective_date: '2026-01-01' }
        ]
      },
      {
        name: 'performance_reviews',
        description: 'Annual employee evaluation scores and ratings (1 to 5 scale)',
        rowCount: 320,
        columns: [
          { name: 'id', type: 'INTEGER', isPrimaryKey: true },
          { name: 'employee_id', type: 'INTEGER', isForeignKey: true, references: 'employees(id)' },
          { name: 'review_period', type: 'VARCHAR(20)' },
          { name: 'rating', type: 'NUMERIC(3,2)' },
          { name: 'feedback_summary', type: 'TEXT' }
        ],
        sampleData: [
          { id: 901, employee_id: 1001, review_period: '2025-H2', rating: 4.90, feedback_summary: 'Exceptional architectural leadership on infrastructure migration.' },
          { id: 902, employee_id: 1002, review_period: '2025-H2', rating: 4.70, feedback_summary: 'Delivered key roadmap initiatives ahead of schedule.' },
          { id: 903, employee_id: 1003, review_period: '2025-H2', rating: 4.80, feedback_summary: 'Exceeded sales target by 140% in Q4.' }
        ]
      }
    ]
  }
];
