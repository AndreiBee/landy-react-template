/**
 * schema.org structured data as JSON-LD. Rendered in the page body (Google
 * reads it anywhere), so it is part of the prerendered HTML.
 */
const JsonLd = ({ data }: { data: object }) => (
  <script
    type="application/ld+json"
    // JSON.stringify output is safe here once "<" is escaped (no "</script>").
    dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
  />
);

export default JsonLd;
