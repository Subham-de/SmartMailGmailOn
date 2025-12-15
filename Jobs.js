function showJobForm(e = {}, jobData = {}, errorMsg = "") {
  const card = CardService.newCardBuilder()
    .setHeader(CardService.newCardHeader().setTitle(jobData.id ? "Edit Job" : "Add Job"));

  const section = CardService.newCardSection();

  // const titleValue = jobData.title || e?.commonEventObject?.formInputs?.title?.stringInputs?.value[0] || "";
  // const descriptionValue = jobData.description || e?.commonEventObject?.formInputs?.description?.stringInputs?.value[0] || "";
  // const companyValue = jobData.company || e?.commonEventObject?.formInputs?.company?.stringInputs?.value[0] || "";
  // const locationValue = jobData.location || e?.commonEventObject?.formInputs?.location?.stringInputs?.value[0] || "";
  // const typeValue = jobData.types || "job"; 
  // const jobId = jobData.id || "";

  const full_name = jobData.name || e?.commonEventObject?.formInputs?.name?.stringInputs?.value[0] || "";
  const email  = jobData.email || e?.commonEventObject?.formInputs?.email?.stringInputs?.value[0] || "";
  const phone = jobData.phone || e?.commonEventObject?.formInputs?.phone?.stringInputs?.value[0] || "";
  const skills = jobData.skills || e?.commonEventObject?.formInputs?.skills?stringInputs?.value[0] || "";

  const nameField = CardService.newTextInput().setFieldName("Full Name").setTitle("Full Name").setValue(full_name);
  const emailField = CardService.newTextInput().setFieldName("email").setTitle("Email").setValue(email);
  const phoneField = CardService.newTextInput().setFieldName("phone").setTitle("phone").setValue(phone);
  const skillsField = CardService.newTextInput().setFieldName("skills").setTitle("skills").setValue(skills);
  const submitAction = CardService.newAction().setFunctionName("handleAddOrEditJob");

  const submitBtn = CardService.newTextButton()
    .setText(jobId ? "Update Job" : "Save Job")
    .setOnClickAction(submitAction)
    .setTextButtonStyle(CardService.TextButtonStyle.FILLED);

  section.addWidget(nameField)
    .addWidget(emailField)
    .addWidget(phoneField)
    .addWidget(skillsField)
    .addWidget(submitBtn);

    if(errorMsg){
    section.addWidget(CardService.newTextParagraph().setText(`<font color="red">${errorMsg}</font>`));
    }
    
  card.addSection(section);
  return card.build();
}

// Add or Edit Job
function handleAddOrEditJob(e) {
  const formInputs = e.commonEventObject.formInputs || {};

  const title = formInputs.title?.stringInputs?.value[0] || "";
  const description = formInputs.description?.stringInputs?.value[0] || "";
  const company = formInputs.company?.stringInputs?.value[0] || "";
  const location = formInputs.location?.stringInputs?.value[0] || "";
  const type = formInputs.types?.stringInputs?.value[0] || "job"; // default type
  const id = formInputs.id?.stringInputs?.value[0] || "";

  if (!title || !description || !company || !location) {
    return showJobForm(e, { id, title, description, company, location, type }, "Please fill in all fields!");
  }

  const apiUrl = "https://693a822c9b80ba7262ca3349.mockapi.io/contacts";
  const payload = { title, description, company, location, type };
  let options = { contentType: "application/json", payload: JSON.stringify(payload) };

  try {
    if (id) {
      options.method = "put";
      UrlFetchApp.fetch(`${apiUrl}/${id}`, options);
      return showJobList("Job updated successfully!");
    } else {
      options.method = "post";
      UrlFetchApp.fetch(apiUrl, options);
      return showJobList("Job added successfully!");
    }
  } catch (err) {
    return showJobForm(e, {}, "Error saving job. Try again!");
  }
}

// Show Job List
function showJobList(message = "") {
  const card = CardService.newCardBuilder()
    .setHeader(CardService.newCardHeader().setTitle("Job List"));
  const addJobSection = CardService.newCardSection();
  const addJobAction = CardService.newAction().setFunctionName("showJobForm");
  const addJobBtn = CardService.newTextButton()
    .setText("Add Job")
    .setOnClickAction(addJobAction)
    .setTextButtonStyle(CardService.TextButtonStyle.FILLED);
  addJobSection.addWidget(addJobBtn);
  card.addSection(addJobSection);

  if (message) {
    card.addSection(
      CardService.newCardSection().addWidget(
        CardService.newTextParagraph().setText(`<font color="green">${message}</font>`)
      )
    );
  }

  const apiUrl = "https://693a822c9b80ba7262ca3349.mockapi.io/contacts";

  try {
    const response = UrlFetchApp.fetch(apiUrl);
    const data = JSON.parse(response.getContentText());

    const jobs = data.filter(item => item.type === "job");

    if (!jobs.length) {
      card.addSection(
        CardService.newCardSection().addWidget(
          CardService.newTextParagraph().setText("No jobs found.")
        )
      );
      return card.build();
    }
    jobs.forEach(job => {
      const jobTitle = CardService.newKeyValue().setTopLabel("Title").setContent(job.title);
      const description = CardService.newKeyValue().setTopLabel("Description").setContent(job.description);
      const company = CardService.newKeyValue().setTopLabel("Company").setContent(job.company);
      const location = CardService.newKeyValue().setTopLabel("Location").setContent(job.location);

      const editAction = CardService.newAction().setFunctionName("editJob");
      editAction.setParameters({ id: job.id });

      const deleteAction = CardService.newAction().setFunctionName("deleteJob");
      deleteAction.setParameters({ id: job.id });

      const buttonSet = CardService.newButtonSet()
        .addButton(CardService.newTextButton().setText("Edit").setOnClickAction(editAction))
        .addButton(CardService.newTextButton().setText("Delete").setOnClickAction(deleteAction));

      const jobSection = CardService.newCardSection()
        .addWidget(jobTitle)
        .addWidget(description)
        .addWidget(company)
        .addWidget(location)
        .addWidget(buttonSet);

      card.addSection(jobSection);
    });

    return card.build();
  } catch (err) {
    return showErrorCard("Failed to fetch jobs!");
  }
}


// Edit Job
function editJob(e) {
  const id = e.parameters.id;
  const apiUrl = `https://693a822c9b80ba7262ca3349.mockapi.io/contacts/${id}`;

  try {
    const response = UrlFetchApp.fetch(apiUrl);
    const job = JSON.parse(response.getContentText());
    return showJobForm({}, job);
  } catch (err) {
    return showErrorCard("Failed to fetch job!");
  }
}

// Delete Job
function deleteJob(e) {
  const id = e.parameters.id;
  const apiUrl = `https://693a822c9b80ba7262ca3349.mockapi.io/contacts/${id}`;

  try {
    UrlFetchApp.fetch(apiUrl, { method: "delete" });
    return showJobList("Job deleted successfully!");
  } catch (err) {
    return showErrorCard("Failed to delete job!");
  }
}

function showSuccessCard(message) {
  return CardService.newCardBuilder()
    .setHeader(CardService.newCardHeader().setTitle("Success"))
    .addSection(CardService.newCardSection().addWidget(
      CardService.newTextParagraph().setText(`<font color="green">${message}</font>`)
    ))
    .build();
}

function showErrorCard(message) {
  return CardService.newCardBuilder()
    .setHeader(CardService.newCardHeader().setTitle("Error"))
    .addSection(CardService.newCardSection().addWidget(
      CardService.newTextParagraph().setText(`<font color="red">${message}</font>`)
    ))
    .build();
}
