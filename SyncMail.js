function showEmailSyncForm(e) {
  const message = getCurrentMessage(e);
  return showSummaryCard(message);
}

function getCurrentMessage(e) {
  try {
    const accessToken = e.gmail.accessToken;
    GmailApp.setCurrentMessageAccessToken(accessToken);
    return GmailApp.getMessageById(e.gmail.messageId);
  } catch (err) {
    console.log("Error:", err);
    return null;
  }
}

function showSummaryCard(message) {
  if (!message) return buildErrorCard("No email selected.");

  const subject = message.getSubject();
  const body = message.getPlainBody();

  const summary = generateSummary(body);
  const actions = extractActions(body);

  const card = CardService.newCardBuilder()
    .setHeader(
      CardService.newCardHeader()
        .setTitle("Email Summarizer")
        .setSubtitle(subject)
    );

  const section = CardService.newCardSection()
    .addWidget(
      CardService.newTextParagraph()
        .setText(`<b>Summary:</b><br>${summary}`)
    )
    .addWidget(
      CardService.newTextParagraph()
        .setText(`<b>Key Points:</b><br>${actions}`)
    );

  section.addWidget(
    CardService.newTextButton()
      .setText("Generate Quick Reply")
      .setOnClickAction(CardService.newAction().setFunctionName("showReplyOptions"))
      .setTextButtonStyle(CardService.TextButtonStyle.FILLED)
  );

  card.addSection(section);
  return card.build();
}

function generateSummary(text) {
  const sentences = text.split(/(?<=\.)/).slice(0, 2); // first 2 sentences
  return sentences.join(" ").substring(0, 400) + "...";
}

function extractActions(text) {
  const lower = text.toLowerCase();

  const points = [];

  if (lower.includes("please")) points.push("Request detected");
  if (lower.includes("tomorrow")) points.push("Deadline: Tomorrow");
  if (lower.includes("today")) points.push("Urgent: Today");
  if (lower.includes("call")) points.push("Action: Schedule a call");
  if (lower.includes("send")) points.push("Action: Something must be sent");
  if (lower.includes("meeting")) points.push("Meeting mentioned");

  return points.length ? points.join("<br>") : "No major action points detected.";
}

function showReplyOptions(e) {
  const card = CardService.newCardBuilder()
    .setHeader(CardService.newCardHeader().setTitle("Quick Reply Generator"));

  const section = CardService.newCardSection()
    .addWidget(
      CardService.newTextButton()
        .setText("👍 Acknowledge")
        .setOnClickAction(
          CardService.newAction()
            .setFunctionName("sendReply")
            .setParameters({ type: "ack" })
        )
        .setTextButtonStyle(CardService.TextButtonStyle.FILLED)
    )
    .addWidget(
      CardService.newTextButton()
        .setText("📅 Request More Time")
        .setOnClickAction(
          CardService.newAction()
            .setFunctionName("sendReply")
            .setParameters({ type: "more_time" })
        )
        .setTextButtonStyle(CardService.TextButtonStyle.FILLED)
    )
    .addWidget(
      CardService.newTextButton()
        .setText("❓ Ask for Clarification")
        .setOnClickAction(
          CardService.newAction()
            .setFunctionName("sendReply")
            .setParameters({ type: "clarify" })
        )
        .setTextButtonStyle(CardService.TextButtonStyle.FILLED)
    );

  card.addSection(section);
  return card.build();
}

function sendReply(e) {
  const messageId = e.gmail.messageId;
  const message = GmailApp.getMessageById(messageId);
  const sender = message.getFrom();

  const type = e.commonEventObject.parameters.type;
  let body = "";

  if (type === "ack") {
    body = "Hi,\n\nThanks for the update. I have received your email.\n\nRegards";
  } else if (type === "more_time") {
    body = "Hi,\n\nThank you for the information. I may need a bit more time and will update you soon.\n\nRegards";
  } else if (type === "clarify") {
    body = "Hi,\n\nThanks for reaching out. Could you please clarify the details?\n\nRegards";
  }

  GmailApp.sendEmail(sender, "Re: " + message.getSubject(), body);

  return CardService.newActionResponseBuilder()
    .setNotification(
      CardService.newNotification().setText("Reply sent successfully!")
    )
    .build();
}

function buildErrorCard(msg) {
  return CardService.newCardBuilder()
    .addSection(
      CardService.newCardSection().addWidget(
        CardService.newTextParagraph().setText(`<b>${msg}</b>`)
      )
    )
    .build();
}
