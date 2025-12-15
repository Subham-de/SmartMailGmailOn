function showContactForm(e = {}, contactData = {}, errorMsg = "") {
  const card = CardService.newCardBuilder()
    .setHeader(CardService.newCardHeader().setTitle("Add / Edit Contact"));

  const section = CardService.newCardSection();

  let extractedName = "";
  let extractedEmail = "";
  let extractedPhone = "";

  // if (!contactData.id && e?.messageMetadata?.senderEmail) {
  //   extractedEmail = e.messageMetadata.senderEmail; 
  //   extractedName = e.messageMetadata.senderName || ""; 
  //   if (e?.messageMetadata?.subject) {
  //     const phoneMatch = e.messageMetadata.subject.match(/\+?\d{10,15}/);
  //     if (phoneMatch) extractedPhone = phoneMatch[0];
  //   }
  // }

  const nameValue = contactData.name || e?.commonEventObject?.formInputs?.name?.stringInputs?.value[0] || extractedName || "";
  const emailValue = contactData.email || e?.commonEventObject?.formInputs?.email?.stringInputs?.value[0] || extractedEmail || "";
  const phoneValue = contactData.phone || e?.commonEventObject?.formInputs?.phone?.stringInputs?.value[0] || extractedPhone || "";
  const notesValue = contactData.notes || e?.commonEventObject?.formInputs?.notes?.stringInputs?.value[0] || "";
  const typeValue = contactData.types || "contact"; // new field
  const contactId = contactData.id || ""; 

  const nameField = CardService.newTextInput().setFieldName("name").setTitle("Full Name").setValue(nameValue);
  const emailField = CardService.newTextInput().setFieldName("email").setTitle("Email").setValue(emailValue);
  const phoneField = CardService.newTextInput().setFieldName("phone").setTitle("Phone Number").setValue(phoneValue).setHint("e.g., +91-XXXXXXXXXX");
  const notesField = CardService.newTextInput().setFieldName("notes").setTitle("Notes").setValue(notesValue);

  const submitAction = CardService.newAction().setFunctionName("handleAddOrEditContact");

  const submitBtn = CardService.newTextButton()
    .setText(contactId ? "Update Contact" : "Save Contact")
    .setOnClickAction(submitAction)
    .setTextButtonStyle(CardService.TextButtonStyle.FILLED);

  section.addWidget(nameField)
         .addWidget(emailField)
         .addWidget(phoneField)
         .addWidget(notesField)
         .addWidget(submitBtn);

  if (errorMsg) {
    section.addWidget(CardService.newTextParagraph().setText(`<font color="red">${errorMsg}</font>`));
  }

  card.addSection(section);
  return card.build();
}

function handleAddOrEditContact(e) {
  const formInputs = e.commonEventObject.formInputs || {};

  const name = formInputs.name?.stringInputs?.value[0] || "";
  const email = formInputs.email?.stringInputs?.value[0] || "";
  const phone = formInputs.phone?.stringInputs?.value[0] || "";
  const notes = formInputs.notes?.stringInputs?.value[0] || "";
  const type = formInputs.types?.stringInputs?.value[0] || "contact"; 
  const id = formInputs.id?.stringInputs?.value[0] || ""; 

  if (!name || !email) {
    return showContactForm(e, {}, "Name and Email are required!");
  }

  const apiUrl = "https://693a822c9b80ba7262ca3349.mockapi.io/contacts";
  const payload = { name, email, phone, notes, type };
  let options = { contentType: "application/json", payload: JSON.stringify(payload) };

  try {
    if (id) {
      options.method = "put";
      UrlFetchApp.fetch(`${apiUrl}/${id}`, options);
      return showContactListing("Contact updated successfully!");
    } else {
      options.method = "post";
      UrlFetchApp.fetch(apiUrl, options);
      return showContactListing("Contact added successfully!");
    }
  } catch (err) {
    return showContactForm(e, {}, "Error saving contact. Try again!");
  }
}

function showContactListing(message = "") {
  const card = CardService.newCardBuilder()
    .setHeader(CardService.newCardHeader().setTitle("Contact List"));
  const addContactSection = CardService.newCardSection();
  const addContactAction = CardService.newAction().setFunctionName("showContactForm");
  const addContactBtn = CardService.newTextButton()
    .setText("Add Contact")
    .setOnClickAction(addContactAction)
    .setTextButtonStyle(CardService.TextButtonStyle.FILLED);
  addContactSection.addWidget(addContactBtn);
  card.addSection(addContactSection);

  if (message) {
    card.addSection(
      CardService.newCardSection().addWidget(
        CardService.newTextParagraph().setText(`<font color="green">${message}</font>`)
      )
    );
  }

  const apiUrl = "https://693a822c9b80ba7262ca3349.mockapi.io/contacts"; // fetch all

  try {
    const response = UrlFetchApp.fetch(apiUrl);
    const data = JSON.parse(response.getContentText());

    const contacts = data.filter(item => item.type === "contact");

    if (!contacts.length) {
      card.addSection(
        CardService.newCardSection().addWidget(
          CardService.newTextParagraph().setText("No contacts found.")
        )
      );
      return card.build();
    }

    contacts.forEach(contact => {
      const nameText = CardService.newKeyValue().setTopLabel("Name").setContent(contact.name);
      const emailText = CardService.newKeyValue().setTopLabel("Email").setContent(contact.email);
      const phoneText = CardService.newKeyValue().setTopLabel("Phone").setContent(contact.phone || "-");
      const notesText = CardService.newKeyValue().setTopLabel("Notes").setContent(contact.notes || "-");

      const editAction = CardService.newAction().setFunctionName("editContact");
      editAction.setParameters({ id: contact.id });

      const deleteAction = CardService.newAction().setFunctionName("deleteContact");
      deleteAction.setParameters({ id: contact.id });

      const buttonSet = CardService.newButtonSet()
        .addButton(CardService.newTextButton().setText("Edit").setOnClickAction(editAction))
        .addButton(CardService.newTextButton().setText("Delete").setOnClickAction(deleteAction));

      const contactSection = CardService.newCardSection()
        .addWidget(nameText)
        .addWidget(emailText)
        .addWidget(phoneText)
        .addWidget(notesText)
        .addWidget(buttonSet);

      card.addSection(contactSection);
    });

    return card.build();
  } catch (err) {
    return showErrorCard("Failed to fetch contacts!");
  }
}

function editContact(e) {
  const id = e.parameters.id;
  const apiUrl = `https://693a822c9b80ba7262ca3349.mockapi.io/contacts/${id}`;

  try {
    const response = UrlFetchApp.fetch(apiUrl);
    const contact = JSON.parse(response.getContentText());
    return showContactForm({}, contact);
  } catch (err) {
    return showErrorCard("Failed to fetch contact!");
  }
}

function deleteContact(e) {
  const id = e.parameters.id;
  const apiUrl = `https://693a822c9b80ba7262ca3349.mockapi.io/contacts/${id}`;

  try {
    UrlFetchApp.fetch(apiUrl, { method: "delete" });
    return showContactListing("Contact deleted successfully!");
  } catch (err) {
    return showErrorCard("Failed to delete contact!");
  }
}
