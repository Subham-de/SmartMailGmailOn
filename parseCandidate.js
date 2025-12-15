function showParseCandidate() {
  const card = buildSelectResumeCard();

  return CardService.newActionResponseBuilder()
    .setNavigation(CardService.newNavigation().pushCard(card))
    .build();
}


function buildSelectResumeCard() {
  const CANDIDATE_FOLDER_ID = "16PR_5GUUG3_9_Wf07GCAr9LWj7SGKE2Z";
  const files = DriveApp.getFolderById(CANDIDATE_FOLDER_ID).getFiles();

  const card = CardService.newCardBuilder()
    .setHeader(CardService.newCardHeader().setTitle("Select Resume"));

  const select = CardService.newSelectionInput()
    .setFieldName("fileId")
    .setType(CardService.SelectionInputType.DROPDOWN)
    .setTitle("Choose candidate document");

  while (files.hasNext()) {
    const file = files.next();
    select.addItem(file.getName(), file.getId(), false);
  }

  card.addSection(
    CardService.newCardSection()
      .addWidget(select)
      .addWidget(
        CardService.newTextButton()
          .setText("Parse")
          .setOnClickAction(
            CardService.newAction().setFunctionName("parseDriveCandidate")
          )
      )
  );

  return card.build();
}

function parseDriveCandidate(e) {
  const fileId = e.formInput.fileId;
  const file = DriveApp.getFileById(fileId);
  const mimeType = file.getMimeType();
  let text = "";

  if (mimeType === MimeType.GOOGLE_DOCS) {
    text = DocumentApp.openById(fileId).getBody().getText();
  } else if (mimeType === MimeType.PDF) {
    text = extractPdfText(file);
  } else {
    text = file.getBlob().getDataAsString();
  }

  const candidate = extractCandidateFields(text);
  const card = buildCandidateForm(candidate);

  return CardService.newActionResponseBuilder()
    .setNavigation(CardService.newNavigation().pushCard(card))
    .build();
}

function extractPdfText(file) {
  if (file.getMimeType() !== MimeType.PDF) {
    return file.getBlob().getDataAsString(); 
  }
  return "PDF parsing without Advanced Drive Service is not supported. Please convert this PDF to Google Docs first.";
}

function extractCandidateFields(text) {
  return {
    name: match(text, /name[:\-]?\s*(.*)/i),
    email: match(text, /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i),
    phone: match(text, /(?:\+?\d{1,3}[\s-]?)?\d{10}/),
    skills: match(text, /skills?[:\-]?\s*(.*)/i),
    raw: text
  };
}

function match(text, regex) {
  const m = text.match(regex);
  return m ? m[1] || m[0] : "";
}


function buildCandidateForm(candidate) {
  const card = CardService.newCardBuilder()
    .setHeader(CardService.newCardHeader().setTitle("Candidate Details"));

  const section = CardService.newCardSection();

  section.addWidget(CardService.newTextInput()
    .setTitle("Full Name")
    .setFieldName("name")
    .setValue(candidate.name || ""));

  section.addWidget(CardService.newTextInput()
    .setTitle("Email")
    .setFieldName("email")
    .setValue(candidate.email || ""));

  section.addWidget(CardService.newTextInput()
    .setTitle("Phone")
    .setFieldName("phone")
    .setValue(candidate.phone || ""));

  section.addWidget(CardService.newTextInput()
    .setTitle("Skills")
    .setMultiline(true)
    .setFieldName("skills")
    .setValue(candidate.skills || ""));

  section.addWidget(
    CardService.newTextButton()
      .setText("Save")
      .setOnClickAction(
        CardService.newAction().setFunctionName("saveCandidateLocal")
      )
  );

  card.addSection(section);
  return card.build();
}

function saveCandidateLocal(e) {
  const sheet = SpreadsheetApp.openById("1SEGdOYC-ccvUftWiqK2eeX5cRAcyHFSENL4NyAjZats").getActiveSheet();

  sheet.appendRow([
    e.formInput.name || "",
    e.formInput.email || "",
    e.formInput.phone || "",
    e.formInput.skills || "",
    new Date()
  ]);

  return CardService.newActionResponseBuilder()
    .setNotification(
      CardService.newNotification()
        .setText("Candidate saved successfully")
    )
    .setStateChanged(true)
    .build();
}


