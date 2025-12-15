function showJobParseForm(e) {
  return showJobInputForm();
}

function showJobInputForm(e = {}, errorMsg = "") {
  const card = CardService.newCardBuilder()
    .setHeader(CardService.newCardHeader().setTitle("Job Details Sender"));

  const section = CardService.newCardSection()
    .addWidget(
      CardService.newTextInput()
        .setFieldName("jobDescription")
        .setTitle("Job Description")
        .setMultiline(true)
        .setHint("Paste or type the job description here")
    )
    .addWidget(
      CardService.newTextInput()
        .setFieldName("documentUrl")
        .setTitle("Document URL (optional)")
        .setHint("Paste the document URL if available")
    )
    .addWidget(
      CardService.newTextInput()
        .setFieldName("recipient")
        .setTitle("Recipient Email")
        .setHint("Enter email to send job details")
    );

  const sendBtn = CardService.newTextButton()
    .setText("Send Job Details")
    .setOnClickAction(CardService.newAction().setFunctionName("sendJobDetails"))
    .setTextButtonStyle(CardService.TextButtonStyle.FILLED);

  section.addWidget(sendBtn);

  if (errorMsg) {
    section.addWidget(
      CardService.newTextParagraph()
        .setText(`<font color="red">${errorMsg}</font>`)
    );
  }

  card.addSection(section);
  return card.build();
}

function sendJobDetails(e) {
  const formInputs = e.commonEventObject.formInputs;
  const recipient = formInputs.recipient?.stringInputs?.value[0];
  const jobDescription = formInputs.jobDescription?.stringInputs?.value[0];
  const documentUrl = formInputs.documentUrl?.stringInputs?.value[0] || "Not provided";

  if (!recipient || !jobDescription) {
    return showJobInputForm(e, "Recipient email and job description are required!");
  }

  const body = `Job Description: ${jobDescription}
                Document URL: ${documentUrl}`;

  GmailApp.sendEmail(recipient, "Job Details Shared", body);

  const response = CardService.newActionResponseBuilder()
    .setNavigation(
      CardService.newNavigation().updateCard(showJobInputForm())
    )
    .setNotification(
      CardService.newNotification().setText("Job details sent successfully!")
    )
    .build();

  return response;
}


