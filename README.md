# Prof. (Dr.) Dhirender Kaushik — Professional Portfolio

Responsive, multi-page academic portfolio inspired by the supplied reference design. Navy-blue and white visual system with gold accents, large image-led hero, academic metrics, research areas, publications, career journey, blog, media gallery and contact page.

## Pages
- `index.html` — Home
- `about.html` — About
- `journey.html` — Professional Journey
- `research.html` — Research
- `publications.html` — Publications
- `blog.html` — Blog
- `media.html` — Media
- `contact.html` — Contact

## Vercel deployment
1. Extract this ZIP.
2. Upload all files and folders to a GitHub repository.
3. Import the repository in Vercel.
4. Framework Preset: Other.
5. Build Command: leave blank.
6. Output Directory: `.`.
7. Deploy.

## Edit website content
Edit `assets/content.js`. It contains editable text and arrays for stats, qualifications, interests, research, publications, blogs, media and journey. Add entries by appending another array item.

## Replace images
- `assets/pharma-lab-hero.webp` is a locally bundled generated science/laboratory visual.
- Campus and conference image URLs are in `assets/content.js` and can be replaced with the client's photos.
- No portrait of Prof. Kaushik was included because the publicly indexed university image records did not provide a directly verifiable portrait file. Replace the hero image with the approved portrait if the client supplies it, or add a portrait URL/path in `index.html`.

## Fact-checking
The public university faculty listing reports Prof. Kaushik as Professor in the Department of Pharmaceutical Sciences, joined 2018, Ph.D., 22 years of teaching/research/industry experience, 5 book chapters, 10 national journal publications, 79 international journal publications and 14 conference/seminar publications. The page also lists his specialization context as Pharmaceutical Sciences; the annual report lists Pharmacology. Please have the client confirm all profile details, publication citations and current designations before launch.

The contact form is front-end only and opens the visitor's default email application. It does not save messages. This is a static site without an admin panel or database.


## Animations and effects
The site includes entrance animations on the hero, scroll-triggered reveal and stagger effects,
hover lift/shadow on cards, image zoom on hover, animated CTA shine, navigation underline,
floating DK badge and focus effects on contact form fields. Motion respects the user's
`prefers-reduced-motion` accessibility setting.
