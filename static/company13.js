// Fill in the advertiser's approved destination after the actual company and URL are provided.
const companyDestination13 = '';
if (companyDestination13) {
  try {
    const destination = new URL(companyDestination13);
    if (destination.protocol === 'https:') {
      const link = document.querySelector('#company-destination13');
      link.href = destination.href;
      link.hidden = false;
      document.querySelector('#company-destination-pending13').hidden = true;
      document.querySelector('#company-destination-note13').textContent = window.KitaranI18n17.t('companyGoNotice');
    }
  } catch { /* An invalid destination remains visibly unavailable. */ }
}
