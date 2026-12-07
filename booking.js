const bookingForm = document.querySelector('.booking-form');
const bookingDate = document.querySelector('#booking-date');
const bookingTime = document.querySelector('#booking-time');
const bookingGuests = document.querySelector('#booking-guests');
const bookingSubmit = bookingForm.querySelector('button');
const bookingStatus = bookingForm.querySelector('[role="status"]');

const cafeClock = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Europe/London', year: 'numeric', month: '2-digit', day: '2-digit',
  hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
});
const bookingDayFormat = new Intl.DateTimeFormat('en-GB', {
  weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC',
});

function updateBookingTimes() {
  const now = Object.fromEntries(cafeClock.formatToParts(new Date()).map(part => [part.type, part.value]));
  const today = [now.year, now.month, now.day].join('-');
  const lastDay = new Date(today);
  lastDay.setUTCDate(lastDay.getUTCDate() + 30);
  bookingDate.min = today;
  bookingDate.max = lastDay.toISOString().slice(0, 10);

  const previousTime = bookingTime.value;
  bookingTime.replaceChildren(new Option('Choose a time', ''));
  bookingStatus.textContent = '';
  const day = bookingDate.valueAsDate?.getUTCDay();
  if (day === 0 && bookingDate.validity.valid) {
    bookingStatus.textContent = 'JAVA is closed on Sundays. Choose another date.';
  } else if (bookingDate.validity.valid) {
    const closingHour = day === 6 ? 14 : 15;
    const earliestMinute = bookingDate.value === today ? Number(now.hour) * 60 + Number(now.minute) : 0;
    for (let minute = 9 * 60; minute < closingHour * 60; minute += 30) {
      if (minute <= earliestMinute) continue;
      const label = String(Math.floor(minute / 60)).padStart(2, '0') + (minute % 60 ? ':30' : ':00');
      bookingTime.add(new Option(label, label));
    }
    if (bookingTime.options.length === 1) {
      bookingStatus.textContent = 'There are no more sample times today. Choose another date.';
    }
  }

  bookingTime.disabled = bookingTime.options.length === 1;
  bookingSubmit.disabled = bookingTime.disabled;
  if ([...bookingTime.options].some(option => option.value === previousTime)) {
    bookingTime.value = previousTime;
  }
}

bookingDate.addEventListener('input', () => {
  bookingTime.value = '';
  updateBookingTimes();
});
bookingTime.addEventListener('change', () => { bookingStatus.textContent = ''; });
bookingGuests.addEventListener('change', () => {
  if (!bookingTime.disabled) bookingStatus.textContent = '';
});
bookingForm.addEventListener('submit', event => {
  event.preventDefault();
  updateBookingTimes();
  if (bookingTime.disabled || !bookingForm.reportValidity()) return;

  const guests = bookingGuests.selectedOptions[0].text;
  const date = bookingDayFormat.format(bookingDate.valueAsDate);
  bookingStatus.textContent = `Demo selection for ${guests} on ${date} at ${bookingTime.value}. No booking was sent.`;
});

updateBookingTimes();
bookingForm.hidden = false;
