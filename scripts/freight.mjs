import { frequencies } from '../src/js/pickups.js';
import { defaultUnit, shipment, shipmentQuery } from '../src/js/shipment.js';

// One set of named fields on the business page and in the actual enquiry.
export function planningFields() {
  const options = ['', ...frequencies]
    .map(
      id =>
        `<option value="${id}" data-i18n="plan.${id || 'choose'}"></option>`,
    )
    .join('');
  return `<div class="field-grid">
                    <label><span class="form__label" data-i18n="form.origin"></span><input class="form__control" name="Utovar" type="text" /></label>
                    <label><span class="form__label" data-i18n="form.destination"></span><input class="form__control" name="Istovar" type="text" /></label>
                    <label><span class="form__label" data-i18n="plan.frequency"></span><select class="form__control" name="Ucestalost">${options}</select></label>
                    <label><span class="form__label" data-date-label data-i18n="form.date"></span><input class="form__control" name="Datum" type="date" max="9999-12-31" /></label>
                  </div>
                  <input class="form__control" name="Dani" type="hidden" disabled />
                  <fieldset class="weekdays" data-weekdays hidden><legend class="form__label" data-i18n="plan.days"></legend></fieldset>
                  <div class="schedule" data-schedule hidden role="status" aria-atomic="true"><strong></strong><div></div></div>`;
}

export function palletExamples() {
  const format = new Intl.NumberFormat('sr-Latn-RS');
  return [1, 4, 12, 24]
    .map(units => {
      const load = shipment([{ ...defaultUnit, units }]);
      const query = shipmentQuery(load).replaceAll('&', '&amp;');
      return `              <tr>
                <th scope="row">${units}</th>
                <td><span data-quantity="${load.totals.mass}">${format.format(load.totals.mass)}</span> kg</td>
                <td><span data-quantity="${load.totals.ldm}">${format.format(load.totals.ldm)}</span> LDM</td>
                <td><a href="kalkulator-tereta?${query}#cargo"><span data-i18n="pallets.edit"></span> <span class="sr-only">${units}</span><span aria-hidden="true">↗</span></a></td>
              </tr>`;
    })
    .join('\n');
}
