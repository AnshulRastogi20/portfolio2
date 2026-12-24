# Every page and link, and the event it sends

Made on 24 December 2026 by opening every public route of the built site in a browser and reading what was on it (23 pages, 147 items in page bodies). It shows the site before the overhaul. One listener covers the whole site, so new links and buttons are counted without being added here.

- **Meta** gets three events only: PageView (every page), ViewContent (product pages) and InitiateCheckout (opening a checkout). The last two start when the product pages exist.
- **The site's own analytics** gets everything in this file. Read it in Admin, Traffic tab.
- **Not a page view:** `/uses` and `/courses/<anything>` only forward, so the page they land on is counted. `/admin` and `/admin/login` are never tracked.

## On every page

Except `/workbook` and `/unsubscribe`, which have no menu or footer.

### Menu

| Link, button or form | Event | Destination |
|---|---|---|
| Sight of Anshul, home | link_click | / |
| Home | link_click | / |
| About | link_click | /about |
| Work | link_click | /skills |
| Blog | link_click | /blog |
| Newsletter | link_click | /newsletter |
| More | button_click | stays on the page |
| Toggle theme | button_click | stays on the page |
| Free workbook | link_click | /workbook |
| Menu | button_click | stays on the page |
| Awards | link_click | /achievements |
| Reviews | link_click | /reviews |
| What I built | link_click | /services |
| One to one | link_click | /coaching |
| Courses | link_click | /courses |
| Now | link_click | /now |
| Resume | link_click | /resume |
| Careers | link_click | /careers |
| Contact | link_click | /contact |

### Footer

| Link, button or form | Event | Destination |
|---|---|---|
| Form: signup footer | form_submit, once saved | site database |
| Free workbook | link_click | /workbook |
| The lectures | link_click | https://youtube.com/@sightofanshul |
| One to one | link_click | /coaching |
| Newsletter | link_click | /newsletter |
| Home | link_click | / |
| About | link_click | /about |
| Work | link_click | /skills |
| Blog | link_click | /blog |
| Awards | link_click | /achievements |
| Reviews | link_click | /reviews |
| Now | link_click | /now |
| Resume | link_click | /resume |
| Socioverse | link_click | https://www.socioverse.io |
| Up N Running | link_click | https://www.upnrunning.in (ad tags added) |
| The systems | link_click | /services |
| Contact | link_click | /contact |
| Privacy | link_click | /privacy |
| Unsubscribe | link_click | /unsubscribe |
| YouTube | link_click | https://youtube.com/@sightofanshul |
| Instagram | link_click | https://instagram.com/sightofanshul |
| X | link_click | https://x.com/AnshulR20 |
| GitHub | link_click | https://github.com/AnshulRastogi20 |
| LinkedIn | link_click | https://www.linkedin.com/in/anshulrastogi20 |
| Email | link_click | /contact |

## Page by page

### `/`

Opening it: `page_view`, sent to the site's analytics and to Meta as PageView.

| Link, button or form | Event | Destination |
|---|---|---|
| Get the free workbook | link_click | /workbook |
| Watch the course | link_click | https://youtube.com/@sightofanshul |
| Get the workbook | link_click | /workbook |
| The playlist | link_click | https://youtube.com/@sightofanshul |
| All work | link_click | /skills |
| &lt;/>Web and AI systemsProducts and automations built with Re... | link_click | /skills |
| ▶Video editingStory-driven edits and post-production, mostl... | link_click | /skills |
| ◐Graphic designThumbnails, logos, decks and print kits. | link_click | /skills |
| All posts | link_click | /blog |
| Career·3 minA New Beginning - My Blog JourneyStarting to wr... | link_click | /blog/a-new-beginning |
| Building·4 minMy First Product Failure - A Lesson in Databa... | link_click | /blog/first-product-failure |
| Tech·4 minDiving into Advanced Web DevelopmentLearning Dock... | link_click | /blog/advanced-web-dev |
| "Socioverse looks quite cool."Ankur WarikooEntrepreneur, co... | link_click | /reviews/ankur-warikoo |
| "Socioverse is sick."Mradul SharmaFounder, Akima FilmsOpen | link_click | /reviews/mradul-sharma |
| "He exceeded every expectation and delivered work that was... | link_click | /reviews/norton-wong |
| "I told him what my vision was and he made it into a realit... | link_click | /reviews/rohit-iyyer |
| "Anshul is fully immersed in the project. Once we sit down,... | link_click | /reviews/karan-bhadauria |
| "Anshul is exceptionally talented at understanding the proj... | link_click | /reviews/utkarsh-bhatia |
| Read them all | link_click | /reviews |

### `/about`

Opening it: `page_view`, sent to the site's analytics and to Meta as PageView.

| Link, button or form | Event | Destination |
|---|---|---|
| Socioverse | link_click | https://www.socioverse.io |
| Up N Running | link_click | https://www.upnrunning.in (ad tags added) |
| BunkToBrains | link_click | https://www.bunktobrains.com |
| Get the free workbook | link_click | /workbook |
| What I'm doing now | link_click | /now |
| SaaSSocioverseFounder, built solo. An Instagram AI SaaS, li... | link_click | https://www.socioverse.io |
| AgencyUp N RunningFounder. An AI automation agency. It deli... | link_click | https://www.upnrunning.in (ad tags added) |
| EdTechBunkToBrainsCo-founder, roughly 40%. EdTech. Postpone... | link_click | https://www.bunktobrains.com |

### `/achievements`

Opening it: `page_view`, sent to the site's analytics and to Meta as PageView.

| Link, button or form | Event | Destination |
|---|---|---|
| VenturesFounded Up N RunningAI automation agency · Jun 2025... | link_click | https://www.upnrunning.in (ad tags added) |
| VenturesLaunched SocioverseInstagram AI SaaS · Jan 2026Buil... | link_click | https://www.socioverse.io |
| VenturesCo-Founded BunkToBrainsEdTech · roughly 40% · Feb 2... | link_click | https://www.bunktobrains.com |
| CertificationsComplete Web Development CourseUdemy · Hitesh... | link_click | https://ude.my/UC-5598cfdd-445f-4d61-a3e6-68c63b9fba96 |
| All | button_click | stays on the page |
| Ventures | button_click | stays on the page |
| Awards | button_click | stays on the page |
| Certifications | button_click | stays on the page |
| Recognition | button_click | stays on the page |
| VenturesJun 2025Founded Up N RunningAI automation agencyA p... | link_click | https://www.upnrunning.in (ad tags added) |
| VenturesJan 2026Launched SocioverseInstagram AI SaaSBuilt s... | link_click | https://www.socioverse.io |
| VenturesFeb 2025Co-Founded BunkToBrainsEdTech · roughly 40%... | link_click | https://www.bunktobrains.com |
| CertificationsMar 2025Complete Web Development CourseUdemy... | link_click | https://ude.my/UC-5598cfdd-445f-4d61-a3e6-68c63b9fba96 |

### `/blog`

Opening it: `page_view`, sent to the site's analytics and to Meta as PageView.

Nothing to click besides the menu and footer.

### `/blog/a-new-beginning` (stands for every blog post)

Opening it: `page_view`, sent to the site's analytics and to Meta as PageView.

| Link, button or form | Event | Destination |
|---|---|---|
| All posts | link_click | /blog |
| Copy link | button_click | stays on the page |
| Form: signup newsletter | form_submit, once saved | site database |
| BuildingMy First Product Failure - A Lesson in DatabasesHow... | link_click | /blog/first-product-failure |
| TechDiving into Advanced Web DevelopmentStarting my journey... | link_click | /blog/advanced-web-dev |
| HackathonAqualoop's Hackathon Journey - From Short Notice t... | link_click | /blog/hackathon-journey |

### `/careers`

Opening it: `page_view`, sent to the site's analytics and to Meta as PageView.

| Link, button or form | Event | Destination |
|---|---|---|
| Apply now | link_click | https://tally.so/r/9q9DeX |
| Apply now | link_click | https://tally.so/r/Y50WAz |
| Apply now | link_click | https://tally.so/r/44J4gr |

### `/coaching`

Opening it: `page_view`, sent to the site's analytics and to Meta as PageView.

| Link, button or form | Event | Destination |
|---|---|---|
| Book a session | link_click | https://sightofai.space |
| The playlist | link_click | https://youtube.com/@sightofanshul |
| The workbook | link_click | /workbook |

### `/contact`

Opening it: `page_view`, sent to the site's analytics and to Meta as PageView.

| Link, button or form | Event | Destination |
|---|---|---|
| Get the free workbook15 sections · no catch→ | link_click | /workbook |
| Form: contact | form_submit, once saved | site database |

### `/courses`

Opening it: `page_view`, sent to the site's analytics and to Meta as PageView.

| Link, button or form | Event | Destination |
|---|---|---|
| Get the workbook | link_click | /workbook |
| Watch the lectures | link_click | https://youtube.com/@sightofanshul |

### `/newsletter`

Opening it: `page_view`, sent to the site's analytics and to Meta as PageView.

| Link, button or form | Event | Destination |
|---|---|---|
| Form: signup newsletter | form_submit, once saved | site database |
| Get the workbook | link_click | /workbook |
| 2025-02-02 · 3 minA New Beginning - My Blog JourneyRead → | link_click | /blog/a-new-beginning |
| 2025-02-10 · 4 minMy First Product Failure - A Lesson in Da... | link_click | /blog/first-product-failure |
| 2025-02-16 · 4 minDiving into Advanced Web DevelopmentRead → | link_click | /blog/advanced-web-dev |
| 2024-02-23 · 5 minAqualoop's Hackathon Journey - From Short... | link_click | /blog/hackathon-journey |
| What I do with your email | link_click | /privacy |

### `/no-such-page` (any address that does not exist)

Opening it: `page_view`, sent to the site's analytics and to Meta as PageView.

| Link, button or form | Event | Destination |
|---|---|---|
| Take me home | link_click | / |

### `/now`

Opening it: `page_view`, sent to the site's analytics and to Meta as PageView.

| Link, button or form | Event | Destination |
|---|---|---|
| /now movement | link_click | https://nownownow.com |

### `/privacy`

Opening it: `page_view`, sent to the site's analytics and to Meta as PageView.

| Link, button or form | Event | Destination |
|---|---|---|
| [email] | link_click | mailto |
| /workbook | link_click | /workbook |
| unsubscribe page | link_click | /unsubscribe |

### `/resume`

Opening it: `page_view`, sent to the site's analytics and to Meta as PageView.

| Link, button or form | Event | Destination |
|---|---|---|
| Download PDF | link_click | /resume.pdf |
| Open in new tab | link_click | /resume.pdf |
| Embedded: www.sightofanshul.com | none (another site's frame) | /resume.pdf |
| Download instead | link_click | /resume.pdf |

### `/reviews`

Opening it: `page_view`, sent to the site's analytics and to Meta as PageView.

| Link, button or form | Event | Destination |
|---|---|---|
| all | button_click | stays on the page |
| featured | button_click | stays on the page |
| "Socioverse looks quite cool."Ankur WarikooEntrepreneur, co... | link_click | /reviews/ankur-warikoo |
| Copy share link | button_click | stays on the page |
| "Socioverse is sick."Mradul SharmaFounder, Akima FilmsOpen | link_click | /reviews/mradul-sharma |
| "He exceeded every expectation and delivered work that was... | link_click | /reviews/norton-wong |
| "I told him what my vision was and he made it into a realit... | link_click | /reviews/rohit-iyyer |
| "Anshul is fully immersed in the project. Once we sit down,... | link_click | /reviews/karan-bhadauria |
| "Anshul is exceptionally talented at understanding the proj... | link_click | /reviews/utkarsh-bhatia |

### `/reviews/ankur-warikoo` (stands for every review)

Opening it: `page_view`, sent to the site's analytics and to Meta as PageView.

| Link, button or form | Event | Destination |
|---|---|---|
| All reviews | link_click | /reviews |
| Copy share link | button_click | stays on the page |

### `/services`

Opening it: `page_view`, sent to the site's analytics and to Meta as PageView.

| Link, button or form | Event | Destination |
|---|---|---|
| Get the free workbook | link_click | /workbook |
| Say hello | link_click | /contact |
| Embedded: www.youtube.com | none (another site's frame) | https://www.youtube.com/embed/wkQnv6027gM |
| Embedded: www.youtube.com | none (another site's frame) | https://www.youtube.com/embed/dDf7CsJ6ilA |
| Get the workbook | link_click | /workbook |

### `/shop`

Opening it: `page_view`, sent to the site's analytics and to Meta as PageView.

| Link, button or form | Event | Destination |
|---|---|---|
| all | button_click | stays on the page |
| saas | button_click | stays on the page |
| service | button_click | stays on the page |
| MerchSoonSocioverseInstagram AI SaaS. Built solo, live, rea... | link_click | /shop/socioverse |
| MerchSoonOTO EngineOutreach-to-onboard automation. Built at... | link_click | /shop/oto-engine |
| MerchSoonVoice AI AssistantCall handling, lead qualificatio... | link_click | /shop/voice-ai |
| MerchSoonLinkedIn AgentLinkedIn outreach with replies score... | link_click | /shop/linkedin-agent |
| MerchSoonCreative Studio AIPosters, thumbnails and short-fo... | link_click | /shop/creative-studio |
| MerchSoonAI Proposal GeneratorProposals drafted from a disc... | link_click | /shop/ai-proposal |

### `/shop/oto-engine` (stands for every built system)

Opening it: `page_view`, sent to the site's analytics and to Meta as PageView.

| Link, button or form | Event | Destination |
|---|---|---|
| Back to shop | link_click | /shop |
| Form: signup product:oto-engine | form_submit, once saved | site database |

### `/shop/socioverse`

Opening it: `page_view`, sent to the site's analytics and to Meta as PageView.

| Link, button or form | Event | Destination |
|---|---|---|
| Back to shop | link_click | /shop |
| Start free today | link_click | https://www.socioverse.io/signup |
| Visit Socioverse | link_click | https://www.socioverse.io |
| Get started | link_click | https://www.socioverse.io/signup |

### `/skills`

Opening it: `page_view`, sent to the site's analytics and to Meta as PageView.

| Link, button or form | Event | Destination |
|---|---|---|
| &lt;/>Web and AI systemsProducts and automations built with Re... | button_click | stays on the page |
| ▶Video editingStory-driven edits and post-production, mostl... | button_click | stays on the page |
| ◐Graphic designThumbnails, logos, decks and print kits. | button_click | stays on the page |
| SocioverseInstagram AI SaaS: script generation, DM automati... | link_click | https://www.socioverse.io |
| Up N RunningThe AI automation agency: OTO Engine, Voice AI,... | link_click | https://www.upnrunning.in (ad tags added) |
| BunkToBrainsEdTech platform, co-founded at roughly 40%. Cou... | link_click | https://www.bunktobrains.com |
| KlipmaVideo clipping SaaS for Akima Films that turns podcas... | link_click | https://www.klipma.com |
| Ramada by WyndhamCinematic single-page hotel site for a Ram... | link_click | https://ramada-vasundhara.lovable.app |
| Vishalaakshi ConsultantsHeritage consultancy site built as... | link_click | https://vishalakshi.lovable.app |
| Rag Brew CafeA fast, responsive cafe site built to turn peo... | link_click | https://rag-brew-cafe.lovable.app |
| OOTO EngineThe outreach-to-onboard pipeline as a multi-tena... | link_click | https://www.upnrunning.in (ad tags added) |
| DDecentralized Uptime MonitorAn incentive-driven monitoring... | link_click | https://maintenance-iota-ten.vercel.app/ |
| WWaste SegregatorTensorFlow waste identification, built in... | link_click | https://recyclopedia-xi.vercel.app/ |
| AAttendance TrackerAn attendance tracker for students, buil... | link_click | https://www.attendit.tech/ |
| AAMA AppAnonymous messaging app for sending and receiving h... | link_click | https://maintenance-iota-ten.vercel.app/ |
| Get the workbook | link_click | /workbook |

### `/unsubscribe`

Opening it: `page_view`, sent to the site's analytics and to Meta as PageView.

| Link, button or form | Event | Destination |
|---|---|---|
| [email] | link_click | mailto |
| Back to the site | link_click | / |

### `/workbook`

Opening it: `page_view`, sent to the site's analytics and to Meta as PageView.

| Link, button or form | Event | Destination |
|---|---|---|
| unnamed | button_click | stays on the page |
| Continue | button_click | stays on the page |
| What I do with your email | link_click | /privacy |
| More about me | link_click | / |
| The free playlist | link_click | https://youtube.com/@sightofanshul |
| Privacy | link_click | /privacy |
| Unsubscribe | link_click | /unsubscribe |
| Contact | link_click | /contact |

## What is not measured

- `/skills`: the small code icon on a project card opens GitHub, but it sits inside the card's own link, so the click is filed under the card's address.
- `/services` and `/reviews/<id>`: plays inside a YouTube or Vimeo frame are not counted. Films hosted on this site can use `trackFilm`.
- `/workbook`: also keeps its own older count in `workbook_events` (page seen, form seen, sent, checkout loaded). The Socioverse checkout frame, which opens after Continue, gets the visit's ad tags in its address. What happens inside it is Socioverse's.
