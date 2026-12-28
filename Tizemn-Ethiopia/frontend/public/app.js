const db = { products: [], jobs: [], pros: [], topics: [], reviews: [], replies: [] };
async function save(kind, body) {
  try {
    const res = await fetch(`${API_URL}/api/${kind}`, { method: "POST", headers: authHeaders(), body: JSON.stringify(body) });
    const out = await res.json();
    if (res.status === 402) offerPayment(out.error);
    if (!res.ok) throw new Error(out.error);
    if (db[kind]) db[kind].unshift(out);
    return true;
  } catch (error) { showToast(`Could not save: ${error.message}`); return false; }
}
async function loadData() {
  await Promise.all(Object.keys(db).map(async kind => {
    try { const res = await fetch(`${API_URL}/api/${kind}`, { headers: authHeaders() }); if (res.ok) db[kind] = await res.json(); }
    catch (error) { console.error(error); }
  }));
  render();
}

const products = [
  { id: 1, name: "MacBook Air M1", category: "Electronics", price: 52000, location: "Bole, Addis Ababa", rating: "4.9", tag: "GREAT VALUE", image: "photo-1496181133206-80ce9b88a853" },
  { id: 2, name: "Studio headphones", category: "Electronics", price: 4800, location: "Kazanchis, Addis Ababa", rating: "4.8", tag: "NEW LISTING", image: "photo-1505740420928-5e560c06d30e" },
  { id: 3, name: "Everyday sneakers", category: "Fashion", price: 2400, location: "Piassa, Addis Ababa", rating: "4.7", tag: "POPULAR", image: "photo-1542291026-7eec264c27ff" },
  { id: 4, name: "Digital camera", category: "Electronics", price: 17800, location: "Megenagna, Addis Ababa", rating: "5.0", tag: "SELLER PICK", image: "photo-1516035069371-29a1b244cc32" },
  { id: 5, name: "Reading chair", category: "Home", price: 6300, location: "CMC, Addis Ababa", rating: "4.6", tag: "GREAT VALUE", image: "photo-1503602642458-232111445657" },
  { id: 6, name: "Smartphone 128 GB", category: "Electronics", price: 14500, location: "Hawassa", rating: "4.8", tag: "NEW LISTING", image: "photo-1511707171634-5f897ff02aa9" },
  { id: 7, name: "Handwoven tote", category: "Fashion", price: 950, location: "Lideta, Addis Ababa", rating: "4.9", tag: "MADE LOCAL", image: "photo-1590874103328-eac38a683ce7" },
  { id: 8, name: "Desk lamp", category: "Home", price: 1250, location: "Mekelle", rating: "4.5", tag: "GREAT VALUE", image: "photo-1507473885765-e6ed057f782c" }
];

const jobs = [
  { title: "Frontend Developer", company: "Blue Nile Digital", location: "Addis Ababa · Hybrid", type: "Full-time", salary: "ETB 35k–50k", category: "Technology", mark: "BN", tone: "" },
  { title: "Junior Accountant", company: "Abay Microfinance", location: "Addis Ababa · On-site", type: "Full-time", salary: "ETB 18k–24k", category: "Finance", mark: "A", tone: "gold" },
  { title: "High School Physics Teacher", company: "Bright Future Academy", location: "Bahir Dar · On-site", type: "Monthly", salary: "ETB 15k–22k", category: "Education", mark: "BF", tone: "blue" },
  { title: "Solar Installation Technician", company: "Green Grid Ethiopia", location: "Hawassa · On-site", type: "Contract", salary: "ETB 20k–30k", category: "Skilled trades", mark: "G", tone: "red" },
  { title: "Community Health Officer", company: "Selam Health Network", location: "Dire Dawa · On-site", type: "Full-time", salary: "ETB 16k–23k", category: "Health", mark: "S", tone: "" },
  { title: "Public Health Extension Worker", company: "Regional Health Office", location: "Bahir Dar · On-site", type: "Government", salary: "ETB 17k–24k", category: "Health", mark: "R", tone: "blue" },
  { title: "Daily Construction Assistant", company: "Independent employer", location: "Addis Ababa · On-site", type: "Daily work", salary: "ETB 700 / day", category: "Daily labor", mark: "⌂", tone: "gold" }
];

const professionals = [
  { name: "Abebe Mekonnen", skill: "Plumbing & water systems", location: "Bole · Addis Ababa", years: "8 years experience", rating: "4.9", reviews: "38 reviews", initials: "AM", tone: "" },
  { name: "Hana Tadesse", skill: "Home & office cleaning", location: "Kazanchis · Addis Ababa", years: "5 years experience", rating: "5.0", reviews: "24 reviews", initials: "HT", tone: "alt" },
  { name: "Dawit Bekele", skill: "Electrical repairs", location: "Megenagna · Addis Ababa", years: "11 years experience", rating: "4.8", reviews: "51 reviews", initials: "DB", tone: "blue" },
  { name: "Saba Tesfaye", skill: "Painting & home finishing", location: "Hawassa", years: "6 years experience", rating: "4.9", reviews: "19 reviews", initials: "ST", tone: "alt" },
  { name: "Yonas Girma", skill: "Car and roadside repair", location: "Piassa · Addis Ababa", years: "9 years experience", rating: "4.7", reviews: "32 reviews", initials: "YG", tone: "blue" },
  { name: "Marta Alemu", skill: "Carpentry & furniture", location: "Bahir Dar", years: "7 years experience", rating: "4.9", reviews: "27 reviews", initials: "MA", tone: "" }
];

const topics = [
  { id: 1, icon: "♡", title: "Keeping our neighborhoods clean", body: "Share practical ideas for making our streets cleaner and safer. Local residents and volunteers are mapping a community clean-up.", replies: 18, tag: "NEIGHBORHOODS" },
  { id: 2, icon: "✿", title: "A reading corner for every child", body: "Teachers and neighbors are gathering books and finding welcoming spaces for after-school reading circles.", replies: 32, tag: "EDUCATION" },
  { id: 3, icon: "↗", title: "Safer routes to the market", body: "Tell us what would help everyone get around safely. Community members are collecting suggestions to discuss with local leaders.", replies: 11, tag: "PUBLIC IDEAS" }
];

const exams = {
  Mathematics: "Practice prompt: If a sequence has a first term of 3 and a common difference of 4, what is its 10th term? Use the arithmetic sequence rule aₙ = a₁ + (n − 1)d.",
  English: "Practice prompt: Read a short passage, identify its main idea, then select the sentence that best supports the author's point.",
  Physics: "Practice prompt: A car accelerates from rest at 2 m/s² for 5 seconds. Use v = u + at to find its final velocity.",
  Biology: "Practice prompt: Describe how the structure of a plant cell supports photosynthesis. Identify the role of chloroplasts.",
  Chemistry: "Practice prompt: Balance the equation H₂ + O₂ → H₂O by counting each type of atom on both sides.",
  Geography: "Practice prompt: Explain two ways elevation influences climate and settlement patterns in the Ethiopian Highlands.",
  History: "Practice prompt: Build a timeline of major events in modern Ethiopian history and explain one important change.",
  Economics: "Practice prompt: Explain how a change in supply, with demand held constant, can affect the market price of a good.",
  Civics: "Practice prompt: Describe one way citizens can participate in their community and identify the rights and responsibilities involved.",
  Aptitude: "Practice prompt: Find the next number in the pattern: 2, 6, 12, 20, 30, __. Describe the rule you used."
};

const languages = {
  en: { navHome: "Home", navMarket: "Marketplace", navJobs: "Jobs", navServices: "Services", navLearn: "Learning", navCommunity: "Community", listSomething: "＋ List something", eyebrow: "YOUR COUNTRY. YOUR COMMUNITY. ONE PLACE.", heroTitle: "Good things happen<br>when we <span>connect.</span>", heroDescription: "Discover local finds, meaningful work, trusted help and new ways to learn — all across Ethiopia.", exploreNow: "Explore Tizemn", meetCommunity: "Meet your community", growingTogether: "Made for the people moving Ethiopia forward", builtFor: "BUILT FOR ALL OF US", marketSubtitle: "Find your next favorite", jobsSubtitle: "Find work that fits", servicesSubtitle: "Good people, close by", learnSubtitle: "Keep growing, anywhere", communitySubtitle: "A stronger us", localPicks: "A LITTLE CLOSER TO HOME", marketPicks: "Good finds, great value.", browseMarket: "Browse marketplace", communityFirst: "COMMUNITY FIRST", bannerTitle: "More than an app.<br>A little more connected.", bannerText: "A place for good ideas, real support and progress we make together.", joinConversation: "Join the conversation", footerNote: "Built with care, for everyone calling Ethiopia home." },
  am: { navHome: "መነሻ", navMarket: "ገበያ", navJobs: "ስራዎች", navServices: "አገልግሎቶች", navLearn: "ትምህርት", navCommunity: "ማህበረሰብ", listSomething: "＋ ዕቃ ይለጥፉ", eyebrow: "አገርዎ። ማህበረሰብዎ። በአንድ ቦታ።", heroTitle: "መልካም ነገሮች<br>በ<span>ግንኙነት</span> ይጀምራሉ።", heroDescription: "በኢትዮጵያ ዙሪያ የአካባቢ ምርቶችን፣ ስራዎችን፣ አስተማማኝ እገዛን እና ትምህርትን ያግኙ።", exploreNow: "ቲዘምን ይመልከቱ", meetCommunity: "ማህበረሰቡን ይቀላቀሉ", growingTogether: "ኢትዮጵያን ለሚያሳድጉ ሰዎች የተዘጋጀ", builtFor: "ለሁላችንም የተሰራ", marketSubtitle: "የሚወዱትን ያግኙ", jobsSubtitle: "የሚስማማ ስራ ያግኙ", servicesSubtitle: "በአቅራቢያዎ ያሉ ባለሙያዎች", learnSubtitle: "በማንኛውም ቦታ ይማሩ", communitySubtitle: "ጠንካራ ማህበረሰብ", localPicks: "ከቤትዎ ቅርብ", marketPicks: "ጥሩ ምርቶች፣ ተመጣጣኝ ዋጋ።", browseMarket: "ገበያውን ይመልከቱ", communityFirst: "ማህበረሰብ ቅድሚያ", bannerTitle: "ከመተግበሪያ በላይ።<br>የበለጠ ተገናኝተናል።", bannerText: "ለጥሩ ሀሳቦች፣ ለእውነተኛ ድጋፍ እና ለጋራ እድገት ቦታ።", joinConversation: "ውይይቱን ይቀላቀሉ", footerNote: "ኢትዮጵያን ለሚጠሩ ሁሉ በፍቅር የተሰራ።" },
  om: { navHome: "Mana", navMarket: "Gabaa", navJobs: "Hojii", navServices: "Tajaajila", navLearn: "Barnoota", navCommunity: "Hawaasa", listSomething: "＋ Waan tokko galchi", eyebrow: "BIYYA KEE. HAWAASA KEE. BAKKA TOKKO.", heroTitle: "Wanti gaariin<br>yeroo <span>wal qunnamnu</span> ta'a.", heroDescription: "Itoophiyaa hunda keessatti oomisha naannoo, hojii, gargaarsa amanamaa fi barnoota haaraa argadhu.", exploreNow: "Tizemn ilaali", meetCommunity: "Hawaasa kee waliin wal bari", growingTogether: "Namoota Itoophiyaa gara fuulduraatti oofaniif", builtFor: "NU HUNDAAF IJAARAME", marketSubtitle: "Kan itti aanu jaallattu argadhu", jobsSubtitle: "Hojii siif malu argadhu", servicesSubtitle: "Ogeessota si bira jiran", learnSubtitle: "Bakka hundatti guddadhu", communitySubtitle: "Hawaasa cimaa", localPicks: "MANA KEETTI DHIYAATA", marketPicks: "Argannoo gaarii, gatii madaalawaa.", browseMarket: "Gabaa ilaali", communityFirst: "HAWAASA DURA", bannerTitle: "App caalaa.<br>Walitti dhihaanne.", bannerText: "Yaada gaarii, deeggarsa dhugaa fi guddina waliin taasifnuuf bakka.", joinConversation: "Mariitti makami", footerNote: "Namoota Itoophiyaa mana jedhaniif jaalalaan hojjetame." },
  ti: { navHome: "መበገሲ", navMarket: "ዕዳጋ", navJobs: "ስራሕ", navServices: "ኣገልግሎት", navLearn: "ትምህርቲ", navCommunity: "ማሕበረሰብ", listSomething: "＋ ነገር ለጥፍ", eyebrow: "ሃገርካ። ማሕበረሰብካ። ሓደ ቦታ።", heroTitle: "ጽቡቕ ነገራት<br>ብ<span>ርክብ</span> ይጅምሩ።", heroDescription: "ኣብ ኢትዮጵያ ናይ ከባቢ ኣቕሑ፣ ስራሕ፣ ዝእመን ሓገዝን ትምህርትን ርኸቡ።", exploreNow: "ቲዘምን ተመልከት", meetCommunity: "ማሕበረሰብ ተላለ", growingTogether: "ኢትዮጵያ ንዝሃንጹ ሰባት ዝተዳለወ", builtFor: "ንኹላትና ዝተሰርሐ", marketSubtitle: "ዝፈትዉዎ ርኸቡ", jobsSubtitle: "ዝሰማማዕ ስራሕ ርኸቡ", servicesSubtitle: "ኣብ ቀረባኹም ዘለዉ ክኢላታት", learnSubtitle: "ኣብ ኩሉ ቦታ ተማሃሩ", communitySubtitle: "ጠንካራ ማሕበረሰብ", localPicks: "ካብ ገዛ ቀረባ", marketPicks: "ጽቡቕ ምርካብ፣ ጽቡቕ ዋጋ።", browseMarket: "ዕዳጋ ተመልከት", communityFirst: "ማሕበረሰብ ቀዳምነት", bannerTitle: "ካብ መተግበሪ ንላዕሊ።<br>ዝተራኸብና።", bannerText: "ንጽቡቕ ሓሳባት፣ ንናይ ሓቂ ደገፍን ንሓባራዊ ዕቤትን ቦታ።", joinConversation: "ዘተ ተሳተፍ", footerNote: "ንኹሎም ንኢትዮጵያ ገዛኦም ዝብሉ ብፍቕሪ ዝተሰርሐ።" }
};

const state = { module: "home", language: "en", marketQuery: "", marketCategory: "All categories", sort: "featured", jobQuery: "", jobCategory: "All fields", serviceQuery: "", serviceCategory: "All skills" };
const homeView = document.querySelector("#home-view");
const moduleView = document.querySelector("#module-view");
const nav = document.querySelector(".primary-nav");
let toastTimer;

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
}
function money(value) { return Number(value).toLocaleString("en-US"); }
function t(key) { return (languages[state.language] && languages[state.language][key]) || languages.en[key] || key; }
function setLanguage(language) {
  state.language = languages[language] ? language : "en";
  document.documentElement.lang = state.language;
  document.querySelectorAll("[data-i18n]").forEach(node => {
    const text = t(node.dataset.i18n);
    if (text.includes("<br>") || text.includes("<span>")) node.innerHTML = text;
    else node.textContent = text;
  });
  render();
}
function changeModule(module) {
  if (!["home", "market", "jobs", "services", "learn", "community"].includes(module)) return;
  state.module = module;
  homeView.hidden = module !== "home";
  moduleView.hidden = module === "home";
  document.querySelectorAll(".nav-link").forEach(link => link.classList.toggle("active", link.dataset.module === module));
  nav.classList.remove("open");
  document.querySelector(".menu-toggle").setAttribute("aria-expanded", "false");
  render();
  window.scrollTo({ top: 0, behavior: "smooth" });
}
function productCard(product) {
  const image = String(product.image || "");
  const imageUrl = image.startsWith("https://res.cloudinary.com/") ? image : `https://images.unsplash.com/${encodeURIComponent(image)}?auto=format&fit=crop&w=720&q=80`;
  const contact = String(product.contact || "").replace(/[^\d+]/g, "");
  const contactDigits = contact.replace(/\D/g, "");
  const reviews = getProductReviews(product.id);
  const rating = reviews.length ? (reviews.reduce((sum, review) => sum + Number(review.rating), 0) / reviews.length).toFixed(1) : product.rating;
  const contactLinks = contactDigits.length >= 7 ? `<a href="tel:${escapeHtml(contact)}">Call seller</a><a href="https://wa.me/${escapeHtml(contactDigits)}" target="_blank" rel="noopener noreferrer">WhatsApp ↗</a>` : "";
  const contactActions = `<div class="product-contact">${contactLinks || `<button data-action="contact-seller" data-name="${escapeHtml(product.name)}">Contact seller</button>`}<button data-action="review-product" data-id="${escapeHtml(product.id)}">Leave a review</button>${product.id >= 1000 ? `<button data-report="${escapeHtml(product.id)}">Report</button>` : ""}</div>`;
  return `<article class="product-card"><div class="product-photo"><img loading="lazy" src="${escapeHtml(imageUrl)}" alt="${escapeHtml(product.name)}" onerror="this.style.display='none'"><span class="product-tag">${escapeHtml(product.tag)}</span></div><div class="product-info"><h3 class="product-name">${escapeHtml(product.name)}</h3><div class="product-location">⌖ ${escapeHtml(product.location)}</div>${product.description ? `<p class="product-description">${escapeHtml(product.description)}</p>` : ""}<div class="product-bottom"><span class="product-price">ETB ${money(product.price)}</span><span class="product-rating">★ ${escapeHtml(rating)}${reviews.length ? ` (${reviews.length})` : ""}</span></div>${contactActions}</div></article>`;
}
function visibleProducts() {
  let list = [...getProducts()];
  if (state.marketCategory !== "All categories") list = list.filter(product => product.category === state.marketCategory);
  if (state.marketQuery) list = list.filter(product => `${product.name} ${product.category} ${product.location}`.toLowerCase().includes(state.marketQuery.toLowerCase()));
  if (state.sort === "low") list.sort((a, b) => a.price - b.price);
  if (state.sort === "high") list.sort((a, b) => b.price - a.price);
  return list;
}
function getProducts() { return [...products, ...db.products]; }
function getProductReviews(id) { return db.reviews.filter(r => String(r.productId) === String(id)); }
function renderHomeProducts() {
  const target = document.querySelector("#home-products");
  if (target) target.innerHTML = getProducts().slice(0, 4).map(productCard).join("");
}
function renderMarket() {
  const list = visibleProducts();
  moduleView.innerHTML = `<div class="module-header"><div><div class="eyebrow">MARKETPLACE · LOCAL FINDS</div><h1>Find something good.</h1><p>Shop thoughtful finds from local sellers. Compare prices, explore by category and contact sellers directly.</p></div><div class="module-tools"><label class="search-box"><span>⌕</span><input id="market-search" type="search" placeholder="Search products or locations..." value="${escapeHtml(state.marketQuery)}" aria-label="Search products"></label><select class="filter-select" id="market-category" aria-label="Filter by product category"><option>All categories</option><option>Electronics</option><option>Fashion</option><option>Home</option></select><button class="button button-green" data-action="sell">＋ Sell a product</button></div></div><div class="module-section-title"><div><h2>${state.sort === "low" ? "Lowest prices first" : "Popular near you"}</h2><p>${list.length} listings · Prices in Ethiopian birr</p></div><select class="filter-select" id="market-sort" aria-label="Sort products"><option value="featured">Featured</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option></select></div><div class="product-grid">${list.length ? list.map(productCard).join("") : '<div class="empty-state">No listings match that search. Try another keyword or category.</div>'}</div><div class="market-note">Some listings are sample data.</div>`;
  document.querySelector("#market-category").value = state.marketCategory;
  document.querySelector("#market-sort").value = state.sort;
  document.querySelector("#market-search").addEventListener("input", event => { state.marketQuery = event.target.value; renderMarket(); const input = document.querySelector("#market-search"); input.focus(); input.setSelectionRange(input.value.length, input.value.length); });
  document.querySelector("#market-category").addEventListener("change", event => { state.marketCategory = event.target.value; renderMarket(); });
  document.querySelector("#market-sort").addEventListener("change", event => { state.sort = event.target.value; renderMarket(); });
}
function getJobs() { return [...jobs, ...db.jobs]; }
function renderJobs() {
  let list = getJobs();
  if (state.jobCategory !== "All fields") list = list.filter(job => job.category === state.jobCategory);
  if (state.jobQuery) list = list.filter(job => `${job.title} ${job.company} ${job.location} ${job.category}`.toLowerCase().includes(state.jobQuery.toLowerCase()));
  moduleView.innerHTML = `<div class="module-header"><div><div class="eyebrow">OPPORTUNITY · FOR EVERY CAREER</div><h1>Find work that fits.</h1><p>Explore local opportunities, from daily work to full-time roles. Apply directly to the employer.</p></div><div class="module-tools"><label class="search-box"><span>⌕</span><input id="job-search" type="search" placeholder="Role, company or location..." value="${escapeHtml(state.jobQuery)}" aria-label="Search jobs"></label><button class="button button-green" data-action="post-job">＋ Post a job</button></div></div><div class="category-pills" id="job-categories">${["All fields", "Technology", "Finance", "Education", "Skilled trades", "Health", "Daily labor"].map(item => `<button class="pill ${state.jobCategory === item ? "active" : ""}" data-job-category="${escapeHtml(item)}">${escapeHtml(item)}</button>`).join("")}</div><div class="module-section-title"><div><h2>Opportunities for you</h2><p>${list.length} open roles · New opportunities added by local employers</p></div></div><div class="job-list">${list.length ? list.map(job => `<article class="job-card"><div class="company-badge ${escapeHtml(job.tone || "")}">${escapeHtml(job.mark || job.company.slice(0, 1))}</div><div class="job-main"><h3>${escapeHtml(job.title)}</h3><div class="job-company">${escapeHtml(job.company)}</div><div class="job-meta"><span>${escapeHtml(job.location)}</span><span>${escapeHtml(job.type)}</span><span>${escapeHtml(job.category)}</span>${job.requiredSkills ? `<span>Skills: ${escapeHtml(job.requiredSkills)}</span>` : ""}${job.deadline ? `<span>Apply by ${escapeHtml(job.deadline)}</span>` : ""}</div></div><div class="job-salary">${escapeHtml(job.salary)}<small>Salary range</small></div><div class="job-actions"><button class="button button-outline" data-action="apply" data-id="${escapeHtml(job.id || "")}" data-title="${escapeHtml(job.title)}" data-company="${escapeHtml(job.company)}">Apply</button>${job.id ? `<button data-report="${escapeHtml(job.id)}">Report</button>` : ""}</div></article>`).join("") : '<div class="empty-state">No roles match yet. Try another search or category.</div>'}</div><div class="market-note">Sample job listings are provided for demonstration. Applications are saved but not forwarded to employers yet.</div>`;
  document.querySelector("#job-search").addEventListener("input", event => { state.jobQuery = event.target.value; renderJobs(); const input = document.querySelector("#job-search"); input.focus(); input.setSelectionRange(input.value.length, input.value.length); });
  document.querySelectorAll("[data-job-category]").forEach(button => button.addEventListener("click", () => { state.jobCategory = button.dataset.jobCategory; renderJobs(); }));
}
function getProfessionals() { return [...professionals, ...db.pros]; }
function renderServices() {
  let list = getProfessionals();
  if (state.serviceCategory !== "All skills") list = list.filter(person => person.skill.toLowerCase().includes(state.serviceCategory.toLowerCase()));
  if (state.serviceQuery) list = list.filter(person => `${person.name} ${person.skill} ${person.location}`.toLowerCase().includes(state.serviceQuery.toLowerCase()));
  moduleView.innerHTML = `<div class="module-header"><div><div class="eyebrow">LOCAL SKILLS · REAL PEOPLE</div><h1>Good help, close to home.</h1><p>Find trusted professionals for the jobs that matter at home and at work — and share feedback after the job is done.</p></div><button class="button button-green" data-action="join-pro">＋ Offer your skills</button></div><div class="service-intro"><div class="service-callout"><div class="eyebrow">HERE WHEN YOU NEED A HAND</div><h2>From the quick fix to the big jobs.</h2><p>Plumbing, electrical repairs, cleaning, carpentry, car trouble and more. Browse nearby professionals and reach out directly.</p><button class="button button-dark" data-action="request-help">Request a professional ↗</button></div><div class="service-visual" aria-hidden="true"><span>🧰</span></div></div><div class="module-tools"><label class="search-box"><span>⌕</span><input id="service-search" type="search" placeholder="Search skills, names or locations..." value="${escapeHtml(state.serviceQuery)}" aria-label="Search professionals"></label><select class="filter-select" id="service-category" aria-label="Filter by service"><option>All skills</option><option>Plumbing</option><option>Cleaning</option><option>Electrical</option><option>Painting</option><option>Car</option><option>Carpentry</option></select></div><div class="module-section-title"><div><h2>Professionals people recommend</h2><p>${list.length} local providers · Ratings from community members</p></div></div><div class="professional-grid">${list.length ? list.map(person => `<article class="professional-card"><div class="professional-top"><div class="professional-avatar ${escapeHtml(person.tone || "")}">${escapeHtml(person.initials || person.name.split(" ").map(part => part[0]).join("").slice(0, 2))}</div><div><h3>${escapeHtml(person.name)}</h3><div class="professional-skill">${escapeHtml(person.skill)}</div></div></div><p>${escapeHtml(person.years)} · Available for home and workplace projects.</p><div class="professional-bottom"><span>⌖ ${escapeHtml(person.location)}</span><span class="stars">★ ${escapeHtml(person.rating)} <span style="color:#90978e;font-weight:400">(${escapeHtml(person.reviews)})</span></span></div><button class="button button-outline" style="width:100%;margin-top:12px" data-action="contact-pro" data-id="${escapeHtml(person.id || "")}" data-name="${escapeHtml(person.name)}">Contact professional</button>${person.id ? `<button data-report="${escapeHtml(person.id)}">Report</button>` : ""}</article>`).join("") : '<div class="empty-state">No professionals match your search yet.</div>'}</div>`;
  document.querySelector("#service-category").value = state.serviceCategory;
  document.querySelector("#service-search").addEventListener("input", event => { state.serviceQuery = event.target.value; renderServices(); const input = document.querySelector("#service-search"); input.focus(); input.setSelectionRange(input.value.length, input.value.length); });
  document.querySelector("#service-category").addEventListener("change", event => { state.serviceCategory = event.target.value; renderServices(); });
}
function renderLearn() {
  const subjectList = Object.keys(exams);
  moduleView.innerHTML = `<div class="module-header"><div><div class="eyebrow">LEARN · PRACTICE · GROW</div><h1>Your next big idea starts here.</h1><p>Study tools for students everywhere. Explore practice prompts, ask a study question or listen with the voice tools available on your device.</p></div><span class="quick-icon icon-learn" style="width:58px;height:58px;font-size:26px">✎</span></div><div class="learn-layout"><article class="learn-panel"><div class="eyebrow">GRADE 12 · EXAM PRACTICE</div><h2>Practice by subject</h2><p>Choose a subject to get a locally available study prompt. This preview does not include official past papers or year-specific archives.</p><div class="study-illustration" aria-label="Study desk illustration"><span>📚 ✏️</span></div><div class="exam-controls"><select class="filter-select" id="exam-subject" aria-label="Choose exam subject">${subjectList.map(subject => `<option>${subject}</option>`).join("")}</select><select class="filter-select" id="exam-year" aria-label="Choose practice year"><option value="">Choose a practice year</option>${Array.from({ length: 13 }, (_, index) => 2006 + index).map(year => `<option>${year}</option>`).join("")}</select><button class="button button-dark" id="show-exam">Explore</button></div><div class="exam-result" id="exam-result">Choose a subject and explore a practice prompt.</div></article><article class="learn-panel"><div class="eyebrow">YOUR STUDY COMPANION</div><h2>Ask a study question.</h2><p>Try a question about a topic you are learning. A demo response offers a simple starting point for your own research.</p><form class="qa-form" id="qa-form"><input class="field-input" id="qa-input" placeholder="What would you like to understand?" aria-label="Ask a study question" required><button class="button button-green">Ask</button></form><div class="exam-result" id="qa-result" style="margin-top:12px">Your question stays in this browser preview. No AI service is connected.</div><div class="voice-row"><select class="filter-select" id="voice-language" aria-label="Choose voice language"><option value="en">English</option><option value="am">አማርኛ</option><option value="om">Afaan Oromo</option><option value="ti">ትግርኛ</option></select><button class="button button-outline" id="speak-prompt">▶ Listen to prompt</button><button class="button button-outline" id="stop-speech">■ Stop</button></div><p class="voice-note">Voice playback uses your device's built-in speech support when available. Voice availability varies by browser and language. This study page works offline after it has loaded.</p></article></div>`;
  document.querySelector("#show-exam").addEventListener("click", () => {
    const subject = document.querySelector("#exam-subject").value;
    const year = document.querySelector("#exam-year").value;
    document.querySelector("#exam-result").textContent = `${year ? `Practice year selected: ${year} E.C. · ` : ""}${subject}: ${exams[subject]} This is an original practice prompt, not an official exam question or a past paper from the selected year.`;
  });
  document.querySelector("#qa-form").addEventListener("submit", event => {
    event.preventDefault();
    const question = document.querySelector("#qa-input").value.trim();
    if (question) document.querySelector("#qa-result").textContent = `Study tip: Start by identifying the key idea in “${question}”. Break it into smaller questions, check a trusted textbook or class note, and explain what you find in your own words. This is a general study suggestion, not an AI-generated answer.`;
  });
  document.querySelector("#speak-prompt").addEventListener("click", () => {
    if (!("speechSynthesis" in window)) { showToast("Speech playback is not supported by this browser."); return; }
    window.speechSynthesis.cancel();
    const subject = document.querySelector("#exam-subject").value;
    const utterance = new SpeechSynthesisUtterance(`${subject}. ${exams[subject]}`);
    const locale = { en: "en-US", am: "am-ET", om: "om-ET", ti: "ti-ET" };
    utterance.lang = locale[document.querySelector("#voice-language").value];
    window.speechSynthesis.speak(utterance);
  });
  document.querySelector("#stop-speech").addEventListener("click", () => { if ("speechSynthesis" in window) window.speechSynthesis.cancel(); });
}
function renderCommunity() {
  const saved = db.topics;
  const allTopics = [...saved, ...topics];
  const health = [
    ["Malaria", "Malaria is an illness spread by infected mosquitoes. Use a bed net, reduce standing water and seek a health professional promptly if you develop a fever, chills or other concerning symptoms."],
    ["HIV", "HIV prevention and testing support are available through health facilities. Condoms and preventive medicines can reduce risk. A trained health professional can help you choose confidential testing and care."],
    ["Cancer", "Cancer includes many conditions and symptoms vary. Early assessment can help; seek a qualified clinician for persistent or unusual changes. Screening recommendations depend on age and individual risk."],
    ["Family planning", "People can discuss a range of family-planning options with a trained health worker. The best choice depends on personal health, needs and preferences."],
    ["Child health", "For urgent symptoms in a child, contact a health professional or emergency service. Vaccination, clean water, nutrition and timely check-ups support children's health."]
  ];
  moduleView.innerHTML = `<div class="module-header"><div><div class="eyebrow">LISTEN · SHARE · HELP EACH OTHER</div><h1>Better things happen together.</h1><p>A respectful space to share community ideas, find trusted health information and turn conversation into action.</p></div><button class="button button-green" data-action="share-idea">＋ Share an idea</button></div><div class="community-layout"><div><div class="module-section-title" style="margin-top:0"><div><h2>What neighbors are talking about</h2><p>Community ideas, shared by people like you</p></div></div><div class="forum-list">${allTopics.map(topic => `<article class="forum-card"><div class="forum-icon">${escapeHtml(topic.icon || "♡")}</div><div><div class="eyebrow" style="font-size:7px">${escapeHtml(topic.tag || "COMMUNITY IDEA")}</div><h3 style="margin-top:5px">${escapeHtml(topic.title)}</h3><p>${escapeHtml(topic.body)}</p><div class="forum-meta">Community discussion · ${db.replies.filter(r => r.topicId === topic.id).length} replies</div>${db.replies.filter(r => r.topicId === topic.id).reverse().map(r => `<p><b>${escapeHtml(r.author)}:</b> ${escapeHtml(r.body)} <button data-report="${escapeHtml(r.id)}">${tr("Report")}</button></p>`).join("")}<button class="button button-outline" data-reply="${escapeHtml(topic.id)}">${tr("Reply")}</button>${topic.id >= 1000 ? `<button data-report="${escapeHtml(topic.id)}">Report</button>` : ""}</div></article>`).join("")}</div></div><aside class="health-panel"><h2>Community health guide</h2><p>Clear starting points for important health conversations.</p>${health.map(([title, body]) => `<div class="health-topic"><button aria-expanded="false">${title} <span style="float:right">＋</span></button><p>${body}</p></div>`).join("")}<div class="health-disclaimer"><b>Important:</b> This general information is not a diagnosis or a substitute for advice from a qualified health professional. For urgent concerns, contact a local clinic or emergency service.</div></aside></div><div class="market-note">Community posts are public. Please avoid sharing personal or sensitive information.</div>`;
  document.querySelectorAll(".health-topic button").forEach(button => button.addEventListener("click", () => {
    const topic = button.parentElement;
    topic.classList.toggle("open");
    button.setAttribute("aria-expanded", topic.classList.contains("open") ? "true" : "false");
    button.querySelector("span").textContent = topic.classList.contains("open") ? "−" : "＋";
  }));
}
function render() {
  if (state.module === "home") renderHomeProducts();
  else if (state.module === "market") renderMarket();
  else if (state.module === "jobs") renderJobs();
  else if (state.module === "services") renderServices();
  else if (state.module === "learn") renderLearn();
  else if (state.module === "community") renderCommunity();
}
function showToast(message) {
  const toast = document.querySelector("#toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2800);
}
function closeModal() { document.querySelector("#modal-root").innerHTML = ""; }
function openModal(title, intro, fields, submitText, onSubmit) {
  const root = document.querySelector("#modal-root");
  root.innerHTML = `<div class="modal-backdrop"><section class="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title"><button class="modal-close" aria-label="Close dialog">×</button><h2 id="modal-title">${escapeHtml(title)}</h2><p class="modal-intro">${escapeHtml(intro)}</p><form id="modal-form"><div class="form-grid">${fields}</div><button class="button button-green form-submit">${escapeHtml(submitText)}</button></form></section></div>`;
  root.querySelector(".modal-close").addEventListener("click", closeModal);
  root.querySelector(".modal-backdrop").addEventListener("click", event => { if (event.target.classList.contains("modal-backdrop")) closeModal(); });
  root.querySelector("#modal-form").addEventListener("submit", event => { event.preventDefault(); const data = Object.fromEntries(new FormData(event.currentTarget).entries()); onSubmit(data); });
  root.querySelector("input,select,textarea")?.focus();
}
function field(name, label, type = "text", required = true, options = null) {
  let control;
  if (options) control = `<select name="${name}" ${required ? "required" : ""}>${options.map(option => `<option>${escapeHtml(option)}</option>`).join("")}</select>`;
  else if (type === "textarea") control = `<textarea name="${name}" ${required ? "required" : ""}></textarea>`;
  else control = `<input name="${name}" type="${type}" ${required ? "required" : ""} ${type === "number" ? 'min="1"' : ""} ${name === "cv" ? 'accept=".pdf,.doc,.docx"' : ""}>`;
  return `<div class="form-field"><label>${escapeHtml(label)}</label>${control}</div>`;
}
function openSellForm() {
  openModal("List a product", "Share a few details so buyers can find your listing. Your listing and phone number will be visible to everyone.", `${field("name", "Product name")}${field("price", "Price (ETB)", "number")}${field("category", "Category", "text", true, ["Electronics", "Fashion", "Home", "Other"])}${field("location", "Location")}${field("contact", "Phone number", "tel")}${field("description", "Description", "textarea", false)}<div class="form-field full"><label>Photos (up to 3 images, 300 KB each)</label><input name="photos" type="file" accept="image/jpeg,image/png,image/webp" multiple></div>`, "Save listing", async data => {
    const files = [...document.querySelector('#modal-form input[name="photos"]').files];
    if (files.length > 3 || files.some(file => file.size > 300 * 1024)) {
      showToast("Choose up to 3 JPG, PNG or WebP images, each no larger than 300 KB.");
      return;
    }
    const photos = await Promise.all(files.map(file => new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(new Error("The selected photo could not be read."));
      reader.readAsDataURL(file);
    }))).catch(() => null);
    if (photos === null) { showToast("Could not read the selected photos."); return; }
    const product = { id: Date.now(), name: data.name.trim(), description: data.description.trim(), price: Number(data.price), category: data.category, location: data.location.trim(), rating: "New", tag: "NEW LISTING", image: photos[0] || "photo-1523275335684-37898b6baf30", photos, contact: data.contact };
    if (!await save("products", product)) return;
    closeModal(); render(); showToast("Your listing was published.");
  });
}
function openJobForm() {
  openModal("Post a job", "Let job seekers know what you're looking for. The role will be visible to everyone.", `${field("title", "Job title")}${field("company", "Company name")}${field("location", "Location")}${field("category", "Field", "text", true, ["Technology", "Finance", "Education", "Skilled trades", "Health", "Daily labor"])}${field("salary", "Salary (ETB)")}${field("type", "Job type", "text", true, ["Full-time", "Contract", "Daily work", "Government", "Monthly"])}${field("requiredSkills", "Required skills")}${field("deadline", "Application deadline", "date")}${field("description", "Job description", "textarea")}`, "Publish job", async data => {
    const role = { ...data, mark: data.company.slice(0, 2).toUpperCase(), tone: "blue" };
    if (!await save("jobs", role)) return;
    closeModal(); renderJobs(); showToast("Job posted.");
  });
}
function openApplyForm(title, company, jobId) {
  openModal("Apply for this role", `${title} at ${company}. Your details and CV (PDF or Word, max 2 MB) go to the employer's Tizemn inbox.`, `${field("name", "Full name")}${field("email", "Email address", "email")}${field("phone", "Phone number", "tel")}${field("location", "Your location")}${field("cv", "Attach CV or résumé", "file", false)}${field("message", "A short note to the employer", "textarea", false)}`, "Send application", async data => {
    const file = data.cv;
    delete data.cv;
    if (file && file.size) {
      if (file.size > 2e6) { showToast("CV must be 2 MB or smaller."); return; }
      data.cv = { name: file.name, data: await new Promise(done => { const r = new FileReader(); r.onload = () => done(r.result); r.readAsDataURL(file); }) };
    }
    if (!await save("applications", { ...data, title, company, jobId })) return;
    closeModal(); showToast("Application saved. Sent to the employer.");
  });
}
function openProfessionalForm() {
  openModal("Offer your skills", "Create a public profile so your community can find you.", `${field("name", "Full name")}${field("skill", "Skill or service")}${field("location", "Location")}${field("years", "Experience")}${field("contact", "Phone number", "tel")}${field("portfolio", "Portfolio link", "url", false)}`, "Save profile", async data => {
    const profile = { ...data, initials: data.name.split(" ").map(part => part[0]).join("").slice(0, 2).toUpperCase(), rating: "New", reviews: "0 reviews", tone: "alt" };
    if (!await save("pros", profile)) return;
    closeModal(); renderServices(); showToast("Your profile was published.");
  });
}
function openIdeaForm() {
  openModal("Share a community idea", "Keep it constructive and avoid including personal or sensitive information.", `${field("title", "What's your idea about?")}${field("tag", "Topic", "text", true, ["Neighborhoods", "Education", "Public ideas", "Health", "Environment"])}${field("body", "Tell the community more", "textarea")}`, "Share idea", async data => {
    const post = { title: data.title, tag: data.tag.toUpperCase(), body: data.body, replies: 0, icon: "♡" };
    if (!await save("topics", post)) return;
    closeModal(); renderCommunity(); showToast("Your idea was shared.");
  });
}
function openReviewForm(productId) {
  const product = getProducts().find(item => String(item.id) === String(productId));
  if (!product) { showToast("That listing is no longer available."); return; }
  openModal(`Review ${product.name}`, "Share an honest rating to help other buyers make an informed choice.", `${field("rating", "Your rating", "text", true, ["5", "4", "3", "2", "1"])}${field("comment", "Your review", "textarea")}`, "Submit review", async data => {
    if (!await save("reviews", { productId, rating: Number(data.rating), comment: data.comment.trim() })) return;
    closeModal(); render(); showToast("Your review was published.");
  });
}
function handleAction(event) {
  const replyButton = event.target.closest("[data-reply]");
  if (replyButton) { const topicId = replyButton.dataset.reply; openModal(tr("Reply"), "", field("body", tr("Reply"), "textarea"), tr("Continue"), async data => {
    if (!await save("replies", { topicId, body: data.body })) return;
    closeModal(); render();
  }); return; }
  const reportButton = event.target.closest("[data-report]");
  if (reportButton) { call("report", { id: reportButton.dataset.report }).then(() => showToast("Reported. Thank you.")).catch(error => showToast(error.message)); return; }
  const moduleButton = event.target.closest("[data-module]");
  if (moduleButton) { changeModule(moduleButton.dataset.module); return; }
  const homeLink = event.target.closest("[data-module-link]");
  if (homeLink) { event.preventDefault(); changeModule(homeLink.dataset.moduleLink); return; }
  const actionButton = event.target.closest("[data-action]");
  if (!actionButton) return;
  const action = actionButton.dataset.action;
  if (action === "post" || action === "sell") openSellForm();
  if (action === "contact-seller") openModal("Contact seller", `${actionButton.dataset.name} is a sample listing and does not have a real seller contact. Listings you add can include a phone number for direct calls and WhatsApp.`, "", "Got it", closeModal);
  if (action === "review-product") openReviewForm(actionButton.dataset.id);
  if (action === "post-job") openJobForm();
  if (action === "apply") openApplyForm(actionButton.dataset.title, actionButton.dataset.company, actionButton.dataset.id);
  if (action === "join-pro") openProfessionalForm();
  if (action === "request-help") openModal("Request a professional", "Tell us what needs attention. No provider is dispatched automatically.", `${field("service", "What do you need help with?")}${field("location", "Your location")}${field("contact", "Phone number", "tel")}${field("details", "Details", "textarea", false)}`, "Send request", async data => {
    if (!await save("requests", data)) return;
    closeModal(); showToast("Your request was saved.");
  });
  if (action === "contact-pro") { const { id, name } = actionButton.dataset; openModal(`Contact ${name}`, "Your message goes to their Tizemn inbox.", `${field("contact", "Your phone number", "tel")}${field("location", "Your location")}${field("service", "What do you need?", "textarea")}`, "Send message", async data => {
    if (!await save("requests", { ...data, proId: id })) return;
    closeModal(); showToast("Message sent.");
  }); }
  if (action === "share-idea") openIdeaForm();
}
document.addEventListener("click", handleAction);
document.querySelector("#language-select").addEventListener("change", event => setLanguage(event.target.value));
document.querySelector(".menu-toggle").addEventListener("click", event => {
  const isOpen = nav.classList.toggle("open");
  event.currentTarget.setAttribute("aria-expanded", String(isOpen));
});
document.addEventListener("keydown", event => { if (event.key === "Escape") closeModal(); });
if ("serviceWorker" in navigator && (location.protocol === "http:" || location.protocol === "https:")) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(error => console.error("Offline app shell registration failed.", error));
  });
}
renderHomeProducts();
loadData();
