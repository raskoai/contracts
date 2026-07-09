const blank = "________________________";

const fields = [
  "trackTitle",
  "releaseDate",
  "effectiveDate",
  "labelName",
  "city",
  "country",
  "genre",
  "duration",
  "isrc",
  "upc",
  "royalty",
  "advance",
  "producer",
  "composer",
  "lyricist",
  "email",
  "address",
];

const checklistItems = [
  { key: "trackTitle", label: "Put the song name" },
  { key: "artists", label: "Put all artists' names" },
  { key: "releaseDate", label: "Put the release date" },
  { key: "effectiveDate", label: "Put the effective date" },
  { key: "metadata", label: "Put ISRC, UPC, genre, and duration" },
  { key: "credits", label: "Put producer, composer, and lyricist" },
  { key: "artistInfo", label: "Put email and address" },
  { key: "deal", label: "Put royalty and advance information" },
];

const form = document.querySelector("#contractForm");
const artistList = document.querySelector("#artistList");
const addArtistBtn = document.querySelector("#addArtistBtn");
const checklist = document.querySelector("#checklist");
const preview = document.querySelector("#contractPreview");
const completionStatus = document.querySelector("#completionStatus");
const progressFill = document.querySelector("#progressFill");
const copyBtn = document.querySelector("#copyBtn");
const downloadBtn = document.querySelector("#downloadBtn");
const printBtn = document.querySelector("#printBtn");

let artistCount = 0;

function valueOf(id) {
  const input = document.querySelector(`#${id}`);
  return input && input.value.trim() ? input.value.trim() : blank;
}

function allFilled(ids) {
  return ids.every((id) => valueOf(id) !== blank);
}

function getArtists() {
  return [...document.querySelectorAll(".artist-input")]
    .map((input) => input.value.trim())
    .filter(Boolean);
}

function addArtist(value = "") {
  artistCount += 1;

  const row = document.createElement("div");
  row.className = "artist-row";
  row.dataset.artistRow = String(artistCount);

  const block = document.createElement("div");
  block.className = "field-block";

  const label = document.createElement("label");
  label.setAttribute("for", `artist-${artistCount}`);
  label.textContent = `Artist ${artistCount}`;

  const input = document.createElement("input");
  input.id = `artist-${artistCount}`;
  input.className = "artist-input";
  input.type = "text";
  input.autocomplete = "off";
  input.placeholder = artistCount === 1 ? "Primary artist" : "Featured artist";
  input.value = value;

  const remove = document.createElement("button");
  remove.className = "remove-artist";
  remove.type = "button";
  remove.title = "Remove artist";
  remove.setAttribute("aria-label", "Remove artist");
  remove.textContent = "-";
  remove.addEventListener("click", () => {
    if (document.querySelectorAll(".artist-row").length > 1) {
      row.remove();
      renumberArtists();
      updateApp();
    }
  });

  input.addEventListener("input", updateApp);
  block.append(label, input);
  row.append(block, remove);
  artistList.append(row);
  renumberArtists();
  updateApp();
}

function renumberArtists() {
  [...document.querySelectorAll(".artist-row")].forEach((row, index) => {
    const label = row.querySelector("label");
    const input = row.querySelector("input");
    const number = index + 1;
    input.id = `artist-${number}`;
    input.placeholder = number === 1 ? "Primary artist" : "Featured artist";
    label.setAttribute("for", input.id);
    label.textContent = `Artist ${number}`;
  });
}

function featuredArtistsText(artists) {
  if (artists.length <= 1) return blank;
  return artists.slice(1).join(", ");
}

function contractText() {
  const artists = getArtists();
  const primaryArtist = artists[0] || blank;
  const featuredArtists = featuredArtistsText(artists);
  const labelName = valueOf("labelName");

  return `${labelName}

DISTRIBUTION & RIGHTS AGREEMENT (REVISED)

Important: This is a readability-focused revision and not legal advice.

1. Recording Information

Song Title: ${valueOf("trackTitle")}
Primary Artist Name: ${primaryArtist}
Featured Artists (if any): ${featuredArtists}
Release Date: ${valueOf("releaseDate")}
Effective Date: ${valueOf("effectiveDate")}
City: ${valueOf("city")}
Country: ${valueOf("country")}
Genre: ${valueOf("genre")}
Duration: ${valueOf("duration")}
ISRC: ${valueOf("isrc")}
UPC: ${valueOf("upc")}
Producer: ${valueOf("producer")}
Composer: ${valueOf("composer")}
Lyricist: ${valueOf("lyricist")}
Artist Email: ${valueOf("email")}
Artist Address: ${valueOf("address")}
Royalty: ${valueOf("royalty")}
Advance: ${valueOf("advance")}

2. Grant of Rights

The Artist grants the Label an exclusive worldwide right during the Term to distribute, stream, monetize, market, advertise and commercially exploit the recording described above.

3. Ownership of Masters

The Artist retains ownership of the master recording and composition unless otherwise agreed in writing.

4. Delivery Requirements

Final WAV master, metadata, artwork, and all required licenses and permissions must be delivered by the Artist.

5. Monetization & Revenue

5.1 The Label retains Net Revenue until documented release-related costs are recouped.

5.2 After achieving the stated performance threshold, the Parties may negotiate a separate revenue split agreement.

5.3 The Label shall maintain reasonable accounting records and provide information upon reasonable request.

6. Content ID & Social Monetization

The Artist authorizes registration in Content ID and similar monetization systems.

7. Artist Warranties

The Artist warrants that all submitted material is original or properly licensed and does not infringe third-party rights.

8. Indemnification

Each Party is responsible for losses caused by its own breach of this Agreement or applicable law.

9. Term

Initial term of three (3) years with automatic one-year renewals unless either Party provides 30 days' written notice before renewal.

10. Termination

The Label may suspend distribution for breach, fraud, platform violations, ownership disputes, or legal risk. Where practical, notice should be provided first.

11. Confidentiality

Commercially sensitive information shall remain confidential except where disclosure is required by law.

12. Limitation of Liability

Nothing in this Agreement limits liability where such limitation is prohibited by applicable law.

13. Governing Law

This Agreement is governed by the laws of Poland.

14. Entire Agreement

This Agreement supersedes prior understandings and may only be amended in writing.

ARTIST

Signature: ____________________
Name: ${primaryArtist}
Date: ${valueOf("effectiveDate")}

LABEL REPRESENTATIVE

Signature: ____________________
Name: _________________________
Date: _________________________`;
}

function completionState() {
  const artists = getArtists();

  return {
    trackTitle: valueOf("trackTitle") !== blank,
    artists: artists.length > 0,
    releaseDate: valueOf("releaseDate") !== blank,
    effectiveDate: valueOf("effectiveDate") !== blank,
    metadata: allFilled(["isrc", "upc", "genre", "duration"]),
    credits: allFilled(["producer", "composer", "lyricist"]),
    artistInfo: allFilled(["email", "address"]),
    deal: allFilled(["royalty", "advance"]),
  };
}

function renderChecklist(state) {
  checklist.innerHTML = "";
  checklistItems.forEach((item) => {
    const li = document.createElement("li");
    li.className = state[item.key] ? "done" : "";

    const dot = document.createElement("span");
    dot.className = "check-dot";
    dot.textContent = state[item.key] ? "✓" : "";

    const label = document.createElement("span");
    label.textContent = item.label;

    li.append(dot, label);
    checklist.append(li);
  });
}

function updateApp() {
  const state = completionState();
  const completed = Object.values(state).filter(Boolean).length;
  const percentage = Math.round((completed / checklistItems.length) * 100);

  completionStatus.textContent = `${percentage}% complete`;
  progressFill.style.width = `${percentage}%`;
  renderChecklist(state);
  preview.textContent = contractText();
}

function downloadContract() {
  const blob = new Blob([contractText()], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  const cleanTitle = valueOf("trackTitle").replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "") || "contract";
  link.href = url;
  link.download = `${cleanTitle}-agreement.txt`;
  link.click();
  URL.revokeObjectURL(url);
}

fields.forEach((id) => {
  document.querySelector(`#${id}`).addEventListener("input", updateApp);
});

addArtistBtn.addEventListener("click", () => addArtist());
copyBtn.addEventListener("click", async () => {
  const text = contractText();
  if (navigator.clipboard && window.isSecureContext) {
    await navigator.clipboard.writeText(text);
  } else {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.left = "-9999px";
    document.body.append(textarea);
    textarea.select();
    document.execCommand("copy");
    textarea.remove();
  }
  copyBtn.textContent = "Copied";
  window.setTimeout(() => {
    copyBtn.textContent = "Copy";
  }, 1200);
});
downloadBtn.addEventListener("click", downloadContract);
printBtn.addEventListener("click", () => window.print());

addArtist();
updateApp();
