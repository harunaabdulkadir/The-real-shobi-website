
import InquiryForm from "@/components/InquiryForm";

export default function BulkSupply() {
  return (
    <main className="page container">

      <span className="eyebrow">
        FOR PROJECTS & ORGANISATIONS
      </span>

      <h1>Bulk Building Materials Supply</h1>

      <p className="lead">
        Sourcing building materials for a construction project,
        institution or organisation? Tell us what you need and
        our team will discuss the supply arrangements with you.
      </p>

      <section className="bulk-supply-intro">

        <h2>Who we serve</h2>

        <div className="bulk-customer-grid">

          <div>
            <h3>Builders & Contractors</h3>
            <p>Building materials for residential and commercial projects.</p>
          </div>

          <div>
            <h3>Construction Companies</h3>
            <p>Materials for construction and development projects.</p>
          </div>

          <div>
            <h3>Schools & Institutions</h3>
            <p>Building and renovation material requirements.</p>
          </div>

          <div>
            <h3>NGOs & Organisations</h3>
            <p>Supply enquiries for institutional and community projects.</p>
          </div>

        </div>

      </section>

      <section className="bulk-enquiry-section">

        <InquiryForm kind="bulk" />

      </section>

    </main>
  );
}
