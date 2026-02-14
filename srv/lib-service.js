const cds = require('@sap/cds');

module.exports = cds.service.impl(function () {
  const { Books } = this.entities;

  /**
   * Before CREATE: validate and normalize data
   */
  this.before('CREATE', Books, (req) => {
    const { bookName, year, isAvailable } = req.data;

    // 1. bookName must exist
    if (!bookName || bookName.trim().length === 0) {
      req.error(400, 'Book name is required');
    }

    // 2. year must be a valid publication year
    const currentYear = new Date().getFullYear();
    if (year && (year < 1500 || year > currentYear)) {
      req.error(
        400,
        `Year must be between 1500 and ${currentYear}`
      );
    }

    // 3. default availability if not provided
    if (isAvailable === undefined) {
      req.data.isAvailable = true;
    }
  });

  /**
   * After CREATE: log what was created (learning purpose)
   */
  this.after('CREATE', Books, (data) => {
    console.log(`📚 Book created: ${data.bookName}`);
  });

  /**
   * Before UPDATE: prevent invalid updates
   */
  this.before('UPDATE', Books, (req) => {
    const { year } = req.data;
    const currentYear = new Date().getFullYear();

    if (year && (year < 1500 || year > currentYear)) {
      req.error(
        400,
        `Year must be between 1500 and ${currentYear}`
      );
    }
  });

  /**
   * Before DELETE: example rule (can be expanded later)
   */
  this.before('DELETE', Books, (req) => {
    // Placeholder for future business rules
    // e.g. prevent deletion if book is borrowed
  });
});

console.log('OData response:', data);

