# Personal Portfolio Website - CSV-Powered

A modern, responsive portfolio website built with Next.js, Tailwind CSS, and Atropos.js for 3D effects. This project showcases a creative front-end developer's work with interactive 3D elements and a sleek dark mode design, **powered by CSV data files for easy content management**.

## ✨ New Features

### 📊 CSV-Powered Content Management
- **Dynamic Content Loading**: All website content is loaded from CSV files
- **Easy Updates**: Simply edit CSV files to update website content
- **No Code Changes**: Update text, images, and data without touching the code
- **Structured Data**: Organized CSV files for different content types

### 🎁 Data Structure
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

## Features

- **Dark Mode Design**: Modern, clean interface with dark theme
- **3D Interactive Elements**: Uses Atropos.js for stunning 3D parallax effects
- **Responsive Design**: Fully responsive on desktop and mobile devices
- **CSV-Powered**: Easy content management through CSV files
- **Three Main Pages**:
  - **Home**: Hero section with 3D avatar and call-to-action buttons
  - **CV**: Professional resume layout with work experience, education, skills, and certificates
  - **Portfolio**: Interactive project showcase with 3D card effects

## Technology Stack

- **Framework**: Next.js 15 with App Router
- **Styling**: Tailwind CSS 4
- **UI Components**: shadcn/ui (modified for dark theme)
- **3D Effects**: Atropos.js
- **Data Management**: CSV files with server-side parsing
- **Icons**: Lucide React
- **Language**: TypeScript

## 🚀 How to Update Content

### 1. Update Personal Information
Edit `src/data/content/home.csv`:
```csv
name,title,description,avatar_image
"Your Name","Your Title","Your description here","your-avatar.jpg"
```

### 2. Update Work Experience
Edit `src/data/content/work_experience.csv`:
```csv
title,company,period,description,achievements
"Job Title","Company Name","2022 - Present","Job description","Achievement 1;Achievement 2;Achievement 3"
```

### 3. Update Education
Edit `src/data/content/education.csv`:
```csv
degree,institution,period,description
"Degree Name","University","2015 - 2019","Education description"
```

### 4. Update Skills
Edit `src/data/content/skills.csv`:
```csv
category,skill
languages,JavaScript
frameworks,React
tools,Git
```

### 5. Update Certificates
Edit `src/data/content/certificates.csv`:
```csv
name,issuer,date,description
"Certificate Name","Issuer","2023","Certificate description"
```

### 6. Update Projects
Edit `src/data/content/projects.csv`:
```csv
title,description,image,technologies,live_demo,source_code
"Project Name","Project description","project.jpg","React,Next.js","https://demo.com","https://github.com/user/repo"
```

### 7. Update Images
- Replace images in `src/data/images/` folder
- Ensure filenames match those referenced in CSV files
- Recommended sizes:
  - Avatar: 400x400px (square)
  - Project thumbnails: 600x400px (16:9 ratio)

## Pages Overview

### 1. Home Page (`/`)
- **Hero Section**: Large name display with gradient text (loaded from CSV)
- **Professional Title**: Professional title (loaded from CSV)
- **3D Avatar**: Interactive avatar with Atropos.js 3D effects
- **Introduction**: Personal description (loaded from CSV)
- **Call-to-Action**: Buttons linking to Portfolio and CV pages

### 2. CV Page (`/cv`)
- **Work Experience**: Detailed cards with job history and achievements (loaded from CSV)
- **Education**: Academic background and certifications (loaded from CSV)
- **Skills**: Organized by categories (loaded from CSV)
- **Certificates**: Professional certifications and credentials (loaded from CSV)
- **PDF Download**: Button to download CV as PDF

### 3. Portfolio Page (`/portfolio`)
- **Project Grid**: Responsive grid layout for projects (loaded from CSV)
- **3D Cards**: Each project card has interactive 3D effects
- **Project Details**: Thumbnail, title, description, and technologies (all loaded from CSV)
- **Action Buttons**: Live Demo and Source Code links (loaded from CSV)

## 3D Effects Implementation

### Atropos.js Integration
- **Avatar 3D Effect**: Applied to the profile picture on the home page
- **Card 3D Effects**: Applied to each project card in the portfolio
- **Configuration**: Custom settings for rotation depth and shadow effects

```javascript
<Atropos
  className="my-atropos"
  shadow={true}
  highlight={true}
  rotateXMax={15}
  rotateYMax={15}
>
  {/* Content with data-atropos-offset attributes */}
</Atropos>
```

## CSV Data Management

### Server-Side Processing
- **Server Actions**: CSV files are parsed on the server side using Node.js `fs` module
- **Type Safety**: TypeScript interfaces for data validation
- **Error Handling**: Graceful fallbacks for missing data or files
- **Performance**: Efficient CSV parsing with minimal overhead

### Data Formats
- **CSV Structure**: Simple comma-separated values format
- **Multi-value Fields**: Semicolons for achievements, commas for technologies
- **Quoted Values**: Support for fields containing commas
- **Unicode Support**: Full UTF-8 character support

## Responsive Design

- **Mobile-First**: Designed for mobile devices first
- **Breakpoints**: Responsive design using Tailwind CSS breakpoints
- **Navigation**: Mobile-friendly hamburger menu
- **Layout**: Flexible grid system that adapts to screen size

## Dark Theme

The entire application uses a sophisticated dark theme:
- **Color Palette**: Carefully chosen colors for dark backgrounds
- **Contrast**: High contrast for readability
- **Consistency**: Unified color scheme across all pages
- **Accessibility**: WCAG compliant color combinations

## Getting Started

1. **Install Dependencies**:
   ```bash
   npm install
   ```

2. **Update CSV Files**: Edit the CSV files in `src/data/content/` with your data
3. **Add Images**: Place your images in `src/data/images/`
4. **Run Development Server**:
   ```bash
   npm run dev
   ```

5. **Build for Production**:
   ```bash
   npm run build
   ```

6. **Start Production Server**:
   ```bash
   npm start
   ```

## Customization

### Content Updates
- **No Code Required**: Simply edit CSV files to update all content
- **Instant Updates**: Changes reflect immediately on the website
- **Structured Data**: Well-organized CSV format for easy management
- **Scalable**: Add new entries by adding new rows to CSV files

### Styling
- **Colors**: Customize colors in `globals.css`
- **Components**: Modify component styles using Tailwind CSS classes
- **3D Effects**: Adjust Atropos.js configurations for different effects
- **Layout**: Responsive grid system that adapts to content

### Adding New Content
1. **New Projects**: Add rows to `projects.csv`
2. **New Experience**: Add rows to `work_experience.csv`
3. **New Skills**: Add rows to `skills.csv`
4. **New Images**: Add images to `images/` folder and reference in CSV

## Browser Support

- Modern browsers with ES6+ support
- Chrome, Firefox, Safari, Edge
- Mobile browsers (iOS Safari, Chrome Mobile)

## Performance

- **Optimized Images**: Placeholder fallbacks for missing images
- **Lazy Loading**: Content loaded on demand
- **Efficient CSV**: Small file sizes for fast loading
- **Minimal JavaScript**: Optimized bundle size

## File Structure

```
src/
├── app/
│   ├── cv/
│   │   └── page.tsx          # CV page with professional layout
│   ├── portfolio/
│   │   └── page.tsx          # Portfolio page with 3D project cards
│   ├── layout.tsx            # Root layout with navigation
│   ├── page.tsx              # Home page with 3D avatar
│   └── globals.css          # Global styles with dark theme
├── components/
│   ├── Header.tsx            # Navigation header component
│   └── ui/                   # shadcn/ui components
├── lib/
│   ├── csv-actions.ts        # Server actions for CSV parsing
│   └── utils.ts              # Utility functions
└── data/
    ├── content/              # CSV data files
    │   ├── home.csv
    │   ├── work_experience.csv
    │   ├── education.csv
    │   ├── skills.csv
    │   ├── certificates.csv
    │   └── projects.csv
    ├── images/               # Image files
    │   ├── avatar.jpg
    │   ├── ecommerce.jpg
    │   ├── taskmanager.jpg
    │   ├── weather.jpg
    │   ├── socialmedia.jpg
    │   ├── portfolio.jpg
    │   └── blog.jpg
    └── README.md             # Data management guide
```

## License

This project is open source and available under the MIT License.

---

Built with ❤️ using Next.js, Tailwind CSS, Atropos.js, and CSV-powered content management