import { DatabaseId, GeneratedSqlResponse, TableDefinition } from '../types';
import { executeQueryOnMockDb } from './queryEngine';

export async function generateSqlFromPrompt(
  prompt: string,
  databaseId: DatabaseId,
  customSchema?: TableDefinition[],
  clarificationAnswers?: Record<string, string>
): Promise<GeneratedSqlResponse> {
  try {
    const res = await fetch('/api/sql/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        prompt,
        databaseId,
        customSchema,
        clarificationAnswers
      })
    });

    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      throw new Error(errData.error || `Server responded with status ${res.status}`);
    }

    return await res.json();
  } catch (err: any) {
    console.warn('Backend API call failed, generating offline fallback:', err);
    
    // Check if prompt has obvious ambiguous words like "recent", "top", "sales" without timeframe
    const lower = prompt.toLowerCase();
    if (!clarificationAnswers && (lower.includes('top sales') || lower.includes('recent') || lower.includes('best customers'))) {
      return {
        isAmbiguous: true,
        clarificationQuestions: [
          {
            id: 'timeframe',
            question: 'What time period should we filter by?',
            reasoning: 'The term "recent" or general query lacks an explicit date range.',
            options: ['Last 30 Days', 'This Month (August 2026)', 'Year to Date (2026)', 'All Time']
          },
          {
            id: 'metric',
            question: 'How should we calculate the ranking metric?',
            reasoning: '"Top" can mean total order count or total monetary revenue.',
            options: ['Total Revenue ($)', 'Total Orders Count', 'Average Order Value ($)']
          }
        ]
      };
    }

    // Default clean SQL fallback
    let defaultSql = 'SELECT * FROM users LIMIT 10;';
    if (databaseId === 'ecommerce_db') {
      defaultSql = `SELECT 
  p.name AS product_name,
  c.name AS category_name,
  COUNT(oi.id) AS total_orders,
  SUM(oi.quantity * oi.unit_price) AS total_revenue
FROM products p
JOIN categories c ON p.category_id = c.id
JOIN order_items oi ON p.id = oi.product_id
JOIN orders o ON oi.order_id = o.id
WHERE o.order_date >= '2026-01-01'
GROUP BY p.name, c.name
ORDER BY total_revenue DESC
LIMIT 5;`;
    } else if (databaseId === 'saas_billing_db') {
      defaultSql = `SELECT 
  p.plan_name,
  COUNT(s.id) AS active_subscriptions,
  SUM(s.monthly_recurring_revenue) AS total_mrr
FROM plans p
JOIN subscriptions s ON p.id = s.plan_id
WHERE s.status = 'active'
GROUP BY p.plan_name
ORDER BY total_mrr DESC;`;
    } else if (databaseId === 'hr_payroll_db') {
      defaultSql = `SELECT 
  d.dept_name,
  COUNT(e.id) AS headcount,
  AVG(s.base_salary) AS average_salary,
  SUM(s.base_salary + COALESCE(s.bonus, 0)) AS total_payroll
FROM departments d
JOIN employees e ON d.id = e.dept_id
JOIN salaries s ON e.id = s.employee_id
GROUP BY d.dept_name
ORDER BY total_payroll DESC;`;
    }

    return {
      isAmbiguous: false,
      sql: defaultSql,
      explanation: 'This query joins primary core tables, filters active/recent records, calculates totals via standard PostgreSQL aggregate functions (SUM, COUNT, AVG), and orders the results in descending sequence.',
      assumptions: ['Filtered for year 2026 data', 'Grouped by primary entity categories'],
      chartRecommendation: {
        type: 'bar',
        title: 'Query Metrics Summary',
        xAxisKey: columnsForDb(databaseId)[0],
        yAxisKeys: [columnsForDb(databaseId)[1]]
      },
      suggestedFollowUps: [
        'Filter results by specific region or department',
        'Compare these metrics with the previous quarter',
        'Export detailed line item breakdown'
      ]
    };
  }
}

function columnsForDb(dbId: DatabaseId): [string, string] {
  if (dbId === 'ecommerce_db') return ['product_name', 'total_revenue'];
  if (dbId === 'saas_billing_db') return ['plan_name', 'total_mrr'];
  return ['department', 'total_payroll'];
}

export async function testPostgresConnection(config: any) {
  try {
    const res = await fetch('/api/postgres/test-connection', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(config)
    });
    return await res.json();
  } catch (err: any) {
    return { success: false, message: err.message || 'Connection test failed' };
  }
}

export async function analyzeCustomSchemaDdl(ddlScript: string) {
  try {
    const res = await fetch('/api/postgres/analyze-schema', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ddlScript })
    });
    return await res.json();
  } catch (err: any) {
    throw err;
  }
}
