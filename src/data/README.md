# Data Structure Guide

This folder contains all the data files for the portfolio website. The content is organized into two main folders:

## 📁 Folder Structure

```
src/data/
├── content/           # CSV files containing all content data
│   ├── home.csv              # Home page data (name, title, description, avatar)
│   ├── work_experience.csv   # Work experience data
│   ├── education.csv         # Education background
│   ├── skills.csv            # Skills categorized by type
│   ├── certificates.csv     # Certifications and credentials
│   └── projects.csv         # Portfolio projects data
└── images/            # Image files
    ├── avatar.jpg            # Profile picture
    ├── ecommerce.jpg         # E-commerce project thumbnail
    ├── taskmanager.jpg       # Task manager project thumbnail
    ├── weather.jpg           # Weather dashboard thumbnail
    ├── socialmedia.jpg       # Social media dashboard thumbnail
    ├── portfolio.jpg         # Portfolio project thumbnail
    └── blog.jpg              # Blog platform thumbnail
```

## 📊 CSV File Formats

### 1. home.csv
Contains the main information for the home page.

**Columns:**
- `name`: Your full name
- `title`: Your professional title
- `description`: Brief introduction about yourself
- `avatar_image`: Filename of your avatar image in the images folder

**Example:**
```csv
name,title,description,avatar_image
John Doe,Creative Front-end Developer,"Passionate about creating beautiful, interactive web experiences with modern technologies.",avatar.jpg
```

### 2. work_experience.csv
Contains your work experience history.

**Columns:**
- `title`: Job title
- `company`: Company name
- `period`: Employment period (e.g., "2022 - Present")
- `description`: Job description
- `achievements`: Key achievements (separated by semicolons)

**Example:**
```csv
title,company,period,description,achievements
"Senior Front-end Developer","Tech Solutions Inc.","2022 - Present","Lead development of responsive web applications.","Increased performance by 40%;Reduced bundle size by 60%;Led team of 5 developers"
```

### 3. education.csv
Contains your educational background.

**Columns:**
- `degree`: Degree or certification name
- `institution`: Educational institution name
- `period`: Study period
- `description`: Description of the education

**Example:**
```csv
degree,institution,period,description
"Bachelor of Computer Science","University of Technology","2015 - 2019","Graduated with honors."
```

### 4. skills.csv
Contains your skills organized by categories.

**Columns:**
- `category`: Skill category (languages, frameworks, tools)
- `skill`: Individual skill name

**Example:**
```csv
category,skill
languages,JavaScript
frameworks,React
tools,Git
```

### 5. certificates.csv
Contains your certifications and credentials.

**Columns:**
- `name`: Certificate name
- `issuer`: Issuing organization
- `date`: Date received
- `description`: Certificate description

**Example:**
```csv
name,issuer,date,description
"React Developer Certification","Meta","2023","Advanced React development patterns."
```

### 6. projects.csv
Contains your portfolio projects.

**Columns:**
- `title`: Project name
- `description`: Project description
- `image`: Image filename in the images folder
- `technologies`: Technologies used (comma-separated)
- `live_demo`: URL to live demo
- `source_code`: URL to source code

**Example:**
```csv
title,description,image,technologies,live_demo,source_code
"E-commerce Platform","Modern e-commerce platform",ecommerce.jpg,"React,Next.js,Node.js",https://example.com/demo,https://github.com/example
```

## 🖼️ Images

Place all your images in the `images/` folder. Supported formats:
- `.jpg`, `.jpeg`
- `.png`
- `.webp`
- `.gif`

**Recommended image sizes:**
- **Avatar**: 400x400px (square)
- **Project thumbnails**: 600x400px (16:9 ratio)

## 🔄 How to Update Content

1. **Edit CSV files**: Open the corresponding CSV file and update the content
2. **Add images**: Place new images in the `images/` folder
3. **Update references**: Make sure image filenames in CSV files match the actual image files
4. **Save changes**: The website will automatically load the updated data

## 📝 CSV Formatting Tips

1. **Quotes**: Use double quotes for fields containing commas
2. **Special characters**: CSV files support Unicode characters
3. **Line breaks**: Keep each record on a single line
4. **Empty fields**: Leave empty but maintain the comma structure
5. **Multiple values**: Use semicolons (;) for achievements and commas for technologies

## 🔧 Technical Details

- **CSV Parser**: Custom parser in `/src/lib/csv-parser.ts`
- **Loading**: Data is loaded client-side when pages mount
- **Error handling**: Fallback to placeholder images if files not found
- **Performance**: CSV files are small and load quickly

## 🚀 Adding New Content

### To add a new project:
1. Add project image to `images/` folder
2. Add new row to `projects.csv`
3. Refresh the portfolio page

### To add new work experience:
1. Add new row to `work_experience.csv`
2. Use semicolons to separate multiple achievements
3. Refresh the CV page

### To add new skills:
1. Add new rows to `skills.csv`
2. Use existing categories or create new ones
3. Refresh the CV page

## 🎨 Customization

The CSV system allows for easy customization:
- Change your name, title, and description anytime
- Update work experience and education as needed
- Add new projects to your portfolio
- Organize skills by category
- Maintain certifications and credentials

All changes are reflected immediately on the website without requiring code modifications.