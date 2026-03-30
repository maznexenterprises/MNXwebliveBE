// sanity/schemas/index.js
// Drop this entire /sanity folder into a new Sanity Studio project

const package_schema = {
  name: 'package',
  title: 'Service Package',
  type: 'document',
  fields: [
    { name: 'title',       type: 'string',  title: 'Package Name' },
    { name: 'price',       type: 'number',  title: 'Price (GBP)' },
    { name: 'interval',    type: 'string',  title: 'Billing', options: { list: ['month', 'year', 'one_time'] } },
    { name: 'description', type: 'text',    title: 'Short Description' },
    { name: 'features',    type: 'array',   title: 'Features', of: [{ type: 'string' }] },
    { name: 'badge',       type: 'string',  title: 'Badge (e.g. Most Popular)' },
    { name: 'highlighted', type: 'boolean', title: 'Highlight this package?' },
    { name: 'order',       type: 'number',  title: 'Display Order' },
    { name: 'stripeId',    type: 'string',  title: 'Stripe Price ID' },
    { name: 'division',    type: 'string',  title: 'Division', options: { list: ['financial', 'recruitment'] } },
  ]
};

const service_schema = {
  name: 'service',
  title: 'Service',
  type: 'document',
  fields: [
    { name: 'title',       type: 'string', title: 'Service Name' },
    { name: 'slug',        type: 'slug',   title: 'Slug', options: { source: 'title' } },
    { name: 'icon',        type: 'string', title: 'Material Icon Name (e.g. analytics)' },
    { name: 'summary',     type: 'text',   title: 'Short Summary' },
    { name: 'description', type: 'array',  title: 'Full Description', of: [{ type: 'block' }] },
    { name: 'features',    type: 'array',  title: 'Key Features', of: [{ type: 'string' }] },
    { name: 'image',       type: 'image',  title: 'Service Image' },
    { name: 'order',       type: 'number', title: 'Display Order' },
  ]
};

const insight_schema = {
  name: 'insight',
  title: 'Market Insight / Blog',
  type: 'document',
  fields: [
    { name: 'title',       type: 'string',   title: 'Article Title' },
    { name: 'slug',        type: 'slug',     title: 'Slug', options: { source: 'title' } },
    { name: 'summary',     type: 'text',     title: 'Summary / Excerpt' },
    { name: 'body',        type: 'array',    title: 'Article Body', of: [{ type: 'block' }, { type: 'image' }] },
    { name: 'category',    type: 'string',   title: 'Category', options: { list: ['Finance', 'Tax', 'Recruitment', 'Immigration', 'Compliance', 'Global Markets'] } },
    { name: 'image',       type: 'image',    title: 'Cover Image' },
    { name: 'publishedAt', type: 'datetime', title: 'Publish Date' },
    { name: 'readTime',    type: 'number',   title: 'Read Time (minutes)' },
    { name: 'author',      type: 'reference', title: 'Author', to: [{ type: 'teamMember' }] },
    { name: 'featured',    type: 'boolean',  title: 'Featured Article?' },
  ]
};

const job_schema = {
  name: 'job',
  title: 'Job Listing',
  type: 'document',
  fields: [
    { name: 'title',       type: 'string',   title: 'Job Title' },
    { name: 'slug',        type: 'slug',     title: 'Slug', options: { source: 'title' } },
    { name: 'sector',      type: 'string',   title: 'Sector', options: { list: ['Finance', 'Tax', 'Audit', 'Advisory', 'Payroll', 'Compliance', 'Banking'] } },
    { name: 'location',    type: 'string',   title: 'Location (e.g. London, UK)' },
    { name: 'jobType',     type: 'string',   title: 'Job Type', options: { list: ['Full-time', 'Part-time', 'Contract', 'Interim', 'Remote'] } },
    { name: 'salaryRange', type: 'string',   title: 'Salary Range' },
    { name: 'summary',     type: 'text',     title: 'Short Summary' },
    { name: 'description', type: 'array',    title: 'Full Description', of: [{ type: 'block' }] },
    { name: 'requirements',type: 'array',    title: 'Requirements', of: [{ type: 'string' }] },
    { name: 'benefits',    type: 'array',    title: 'Benefits', of: [{ type: 'string' }] },
    { name: 'status',      type: 'string',   title: 'Status', options: { list: ['active', 'filled', 'draft'] }, initialValue: 'active' },
    { name: 'featured',    type: 'boolean',  title: 'Featured Job?' },
    { name: 'urgent',      type: 'boolean',  title: 'Urgent Hire?' },
    { name: 'publishedAt', type: 'datetime', title: 'Publish Date' },
  ]
};

const teamMember_schema = {
  name: 'teamMember',
  title: 'Team Member',
  type: 'document',
  fields: [
    { name: 'name',   type: 'string', title: 'Full Name' },
    { name: 'role',   type: 'string', title: 'Job Title' },
    { name: 'bio',    type: 'text',   title: 'Biography' },
    { name: 'photo',  type: 'image',  title: 'Profile Photo' },
    { name: 'linkedin',type:'url',    title: 'LinkedIn URL' },
    { name: 'order',  type: 'number', title: 'Display Order' },
  ]
};

const testimonial_schema = {
  name: 'testimonial',
  title: 'Testimonial',
  type: 'document',
  fields: [
    { name: 'name',    type: 'string', title: 'Client Name' },
    { name: 'role',    type: 'string', title: 'Client Role' },
    { name: 'company', type: 'string', title: 'Company' },
    { name: 'quote',   type: 'text',   title: 'Testimonial Quote' },
    { name: 'rating',  type: 'number', title: 'Rating (1-5)', validation: Rule => Rule.min(1).max(5) },
  ]
};

module.exports = [
  package_schema,
  service_schema,
  insight_schema,
  job_schema,
  teamMember_schema,
  testimonial_schema
];
