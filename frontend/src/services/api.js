const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "";

export async function apiRequest(endpoint, options = {}) {
  const headers = { ...options.headers };

  if (options.body) {
    headers["Content-Type"] = "application/json";
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.detail || `API Error: ${response.status}`);
  }

  return data;
}

export async function getHealth() {
  return apiRequest("/health");
}

export async function getModels() {
  return apiRequest("/api/v1/models");
}

export async function getHistory() {
  return apiRequest("/api/v1/history/");
}

export async function predictChurn(customerData) {
  return apiRequest("/api/v1/churn/predict", {
    method: "POST",
    body: JSON.stringify(customerData),
  });
}


export async function predictSegmentation(customerData) {
  return apiRequest("/api/v1/segmentation/predict", {
    method: "POST",
    body: JSON.stringify(customerData),
  });
}


export async function predictRevenue(history) {
  return apiRequest("/api/v1/revenue/forecast", {
    method: "POST",
    body: JSON.stringify({ history }),
  });
}


export async function getAnalytics() {
  return apiRequest("/api/v1/analytics/summary");
}


export async function getCustomers({
  search = "",
  segment = "",
  page = 1,
  page_size = 20
} = {}) {
  const params = new URLSearchParams({
    search,
    segment,
    page: String(page),
    page_size: String(page_size)
  });

  return apiRequest(`/api/v1/customers/?${params.toString()}`);
}

export async function getCustomerSummary() {
  return apiRequest("/api/v1/customers/summary");
}

export async function getCustomer(customerId) {
  return apiRequest(`/api/v1/customers/${customerId}`);
}
