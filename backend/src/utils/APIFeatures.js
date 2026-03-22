/**
 * @file utils/APIFeatures.js
 * @description Query helper for filtering, searching, sorting, pagination.
 */
class APIFeatures {
  constructor(query, queryString) {
    this.query = query;
    this.queryString = queryString;
    this.filterQuery = {};
  }

  search(fields = ['name']) {
    if (this.queryString.q) {
      this.query = this.query.find({ $text: { $search: this.queryString.q } });
    }
    return this;
  }

  filter() {
    const queryObj = { ...this.queryString };
    const excluded = ['q', 'sort', 'page', 'limit', 'fields'];
    excluded.forEach(f => delete queryObj[f]);

    // Advanced filtering: gte, gt, lte, lt
    let queryStr = JSON.stringify(queryObj);
    queryStr = queryStr.replace(/\b(gte|gt|lte|lt)\b/g, match => `$${match}`);
    const parsed = JSON.parse(queryStr);

    // Handle special filters
    if (parsed.minPrice || parsed.maxPrice) {
      parsed.price = {};
      if (parsed.minPrice) { parsed.price.$gte = parseFloat(parsed.minPrice); delete parsed.minPrice; }
      if (parsed.maxPrice) { parsed.price.$lte = parseFloat(parsed.maxPrice); delete parsed.maxPrice; }
    }

    if (parsed.rating) {
      parsed['ratings.average'] = { $gte: parseFloat(parsed.rating) };
      delete parsed.rating;
    }

    if (parsed.inStock === 'true') {
      parsed.stock = { $gt: 0 };
      delete parsed.inStock;
    }

    this.filterQuery = parsed;
    this.query = this.query.find(parsed);
    return this;
  }

  sort() {
    const sortMap = {
      'price_asc': 'price',
      'price_desc': '-price',
      'rating': '-ratings.average',
      'newest': '-createdAt',
      'popularity': '-soldCount',
      'discount': '-discountPercent',
    };
    const sortField = sortMap[this.queryString.sort] || '-createdAt';
    this.query = this.query.sort(sortField);
    return this;
  }

  paginate() {
    const page = parseInt(this.queryString.page) || 1;
    const limit = Math.min(parseInt(this.queryString.limit) || 20, 100);
    this.query = this.query.skip((page - 1) * limit).limit(limit);
    return this;
  }
}

module.exports = APIFeatures;
