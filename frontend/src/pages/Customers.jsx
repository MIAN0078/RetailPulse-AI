import { useEffect, useState } from "react";
import {
  Search, Users, ShoppingBag, Wallet,
  CalendarDays, ChevronLeft, ChevronRight,
  Eye, X, RefreshCw
} from "lucide-react";

import {
  getCustomers,
  getCustomerSummary,
  getCustomer
} from "../services/api";


export default function Customers() {
  const [customers, setCustomers] = useState([]);
  const [summary, setSummary] = useState(null);
  const [search, setSearch] = useState("");
  const [segment, setSegment] = useState("");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState(null);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [detailLoading, setDetailLoading] = useState(false);
  const [error, setError] = useState("");

  const pageSize = 20;

  async function loadSummary() {
    try {
      const data = await getCustomerSummary();
      setSummary(data);
    } catch (err) {
      setError(err.message);
    }
  }

  async function loadCustomers() {
    setLoading(true);
    setError("");

    try {
      const data = await getCustomers({
        search,
        segment,
        page,
        page_size: pageSize
      });

      setCustomers(data.customers || []);
      setPagination(data);
    } catch (err) {
      setError(err.message);
      setCustomers([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadSummary();
  }, []);

  useEffect(() => {
    loadCustomers();
  }, [search, segment, page]);

  function handleSearch(value) {
    setSearch(value);
    setPage(1);
  }

  function handleSegment(value) {
    setSegment(value);
    setPage(1);
  }

  async function openCustomer(customerId) {
    setDetailLoading(true);
    setSelectedCustomer(null);

    try {
      const data = await getCustomer(customerId);
      setSelectedCustomer(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setDetailLoading(false);
    }
  }

  function formatCurrency(value) {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "GBP",
      maximumFractionDigits: 2
    }).format(value || 0);
  }

  function formatDate(value) {
    if (!value) return "N/A";

    const date = new Date(value.replace(" ", "T"));

    if (Number.isNaN(date.getTime())) return value;

    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric"
    });
  }

  function segmentClass(value) {
    if (value?.includes("Champions")) return "champion";
    if (value?.includes("At-Risk")) return "at-risk";
    return "regular";
  }

  return (
    <div className="customers-page">

      <div className="page-heading">
        <div>
          <span className="eyebrow">CUSTOMER MANAGEMENT</span>
          <h2>Customers</h2>
          <p>Explore and analyze your retail customer database.</p>
        </div>

        <button
          className="secondary-button"
          onClick={() => {
            loadSummary();
            loadCustomers();
          }}
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {error && (
        <div className="customers-error">
          {error}
        </div>
      )}

      <div className="customer-stat-grid">

        <div className="panel customer-stat-card">
          <div className="customer-stat-icon">
            <Users size={21} />
          </div>
          <span>Total Customers</span>
          <h3>{summary?.total_customers?.toLocaleString() ?? "..."}</h3>
          <small>Identified retail customers</small>
        </div>

        <div className="panel customer-stat-card">
          <div className="customer-stat-icon">
            <ShoppingBag size={21} />
          </div>
          <span>Total Orders</span>
          <h3>{summary?.total_orders?.toLocaleString() ?? "..."}</h3>
          <small>Recorded purchase frequency total</small>
        </div>

        <div className="panel customer-stat-card">
          <div className="customer-stat-icon">
            <Wallet size={21} />
          </div>
          <span>Total Monetary Value</span>
          <h3>{summary ? formatCurrency(summary.total_monetary) : "..."}</h3>
          <small>Historical customer spending</small>
        </div>

        <div className="panel customer-stat-card">
          <div className="customer-stat-icon">
            <CalendarDays size={21} />
          </div>
          <span>Average Recency</span>
          <h3>
            {summary ? `${summary.average_recency} days` : "..."}
          </h3>
          <small>Average days since last purchase</small>
        </div>

      </div>

      <div className="panel customers-table-panel">

        <div className="customers-toolbar">
          <div>
            <h3>Customer Directory</h3>
            <p>Search and explore customer records.</p>
          </div>

          <div className="customers-filters">
            <div className="customer-search">
              <Search size={17} />
              <input
                type="text"
                placeholder="Search Customer ID..."
                value={search}
                onChange={(e) => handleSearch(e.target.value)}
              />
            </div>

            <select
              value={segment}
              onChange={(e) => handleSegment(e.target.value)}
            >
              <option value="">All Segments</option>
              <option value="Champions / High-Value Loyal">
                Champions / High-Value Loyal
              </option>
              <option value="Regular / Developing">
                Regular / Developing
              </option>
              <option value="At-Risk / Inactive">
                At-Risk / Inactive
              </option>
            </select>
          </div>
        </div>

        <div className="customers-table-wrap">
          <table className="customers-table">
            <thead>
              <tr>
                <th>Customer ID</th>
                <th>Segment</th>
                <th>Total Orders</th>
                <th>Total Spending</th>
                <th>Last Purchase</th>
                <th>Recency</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="7" className="customer-empty">
                    Loading customers...
                  </td>
                </tr>
              ) : customers.length === 0 ? (
                <tr>
                  <td colSpan="7" className="customer-empty">
                    No customers found.
                  </td>
                </tr>
              ) : (
                customers.map((customer) => (
                  <tr key={customer.customer_id}>
                    <td>
                      <strong>#{customer.customer_id}</strong>
                    </td>

                    <td>
                      <span className={`customer-segment ${segmentClass(customer.segment)}`}>
                        {customer.segment}
                      </span>
                    </td>

                    <td>{customer.frequency.toLocaleString()}</td>
                    <td>{formatCurrency(customer.monetary)}</td>
                    <td>{formatDate(customer.last_purchase_date)}</td>
                    <td>{customer.recency} days</td>

                    <td>
                      <button
                        className="customer-view-button"
                        onClick={() => openCustomer(customer.customer_id)}
                      >
                        <Eye size={15} />
                        View
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="customers-pagination">
          <span>
            {pagination
              ? `Showing ${customers.length} of ${pagination.total.toLocaleString()} customers`
              : "Loading..."}
          </span>

          <div>
            <button
              disabled={page <= 1 || loading}
              onClick={() => setPage((p) => p - 1)}
            >
              <ChevronLeft size={17} />
              Previous
            </button>

            <span>
              Page {pagination?.page || page} of {pagination?.total_pages || 1}
            </span>

            <button
              disabled={!pagination || page >= pagination.total_pages || loading}
              onClick={() => setPage((p) => p + 1)}
            >
              Next
              <ChevronRight size={17} />
            </button>
          </div>
        </div>

      </div>

      {detailLoading && (
        <div className="customer-detail-panel panel">
          Loading customer details...
        </div>
      )}

      {selectedCustomer && (
        <div className="customer-modal-overlay">
          <div className="panel customer-detail-modal">

            <div className="customer-modal-heading">
              <div>
                <span className="eyebrow">CUSTOMER PROFILE</span>
                <h3>Customer #{selectedCustomer.customer_id}</h3>
              </div>

              <button
                className="customer-close-button"
                onClick={() => setSelectedCustomer(null)}
              >
                <X size={20} />
              </button>
            </div>

            <div className="customer-detail-grid">
              <div>
                <span>Customer ID</span>
                <strong>{selectedCustomer.customer_id}</strong>
              </div>

              <div>
                <span>Segment</span>
                <strong>{selectedCustomer.segment}</strong>
              </div>

              <div>
                <span>Total Orders</span>
                <strong>{selectedCustomer.frequency}</strong>
              </div>

              <div>
                <span>Total Spending</span>
                <strong>{formatCurrency(selectedCustomer.monetary)}</strong>
              </div>

              <div>
                <span>Last Purchase</span>
                <strong>{formatDate(selectedCustomer.last_purchase_date)}</strong>
              </div>

              <div>
                <span>Recency</span>
                <strong>{selectedCustomer.recency} days</strong>
              </div>

              <div>
                <span>Cluster</span>
                <strong>{selectedCustomer.cluster}</strong>
              </div>
            </div>

            <button
              className="primary-button"
              onClick={() => setSelectedCustomer(null)}
            >
              Close Details
            </button>

          </div>
        </div>
      )}

    </div>
  );
}
