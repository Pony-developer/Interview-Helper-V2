import type { ModuleDef } from "../types";
import { check, htmlPractice, L } from "./shared";

export const htmlTablesGymModule: ModuleDef = {
  slug: "html-tables-gym",
  title: L("Gym: tables", "Тренажер: таблиці"),
  slides: [
    htmlPractice({
      slug: "gym-invoice",
      title: L("Practice: An invoice", "Практика: Рахунок"),
      solution: `<table>
  <caption>Invoice 42</caption>
  <thead>
    <tr><th scope="col">Item</th><th scope="col">Price</th><th scope="col">Count</th><th scope="col">Sum</th></tr>
  </thead>
  <tbody>
    <tr><th scope="row">Tent</th><td>$150</td><td>1</td><td>$150</td></tr>
    <tr><th scope="row">Boots</th><td>$50</td><td>2</td><td>$100</td></tr>
  </tbody>
  <tfoot>
    <tr><th scope="row" colspan="3">Subtotal</th><td>$250</td></tr>
    <tr><th scope="row" colspan="3">VAT 20%</th><td>$50</td></tr>
    <tr><th scope="row" colspan="3">Total</th><td>$300</td></tr>
  </tfoot>
</table>
`,
      checks: [
        check("1", L("The name `Invoice 42`, 4 columns, 6 rows", "Назва `Invoice 42`, 4 колонки, 6 рядків"), "caption ~ /^invoice 42$/i", "grid(table, 4x6)"),
        check("2", L("Column headers in `thead`", "Заголовки колонок у `thead`"), "4 thead th[scope=col]"),
        check("3", L("Two goods with row headers", "Два товари із заголовками рядків"), "2 tbody > tr > th[scope=row]:first-child"),
        check("4", L("Three totals with a header of three columns", "Три підсумки із заголовком на три колонки"), "3 tfoot > tr > th[scope=row][colspan=\"3\"]", "tfoot tr:last-child td ~ /^\\$300$/"),
      ],
    }),
    htmlPractice({
      slug: "gym-calendar",
      title: L("Practice: A calendar", "Практика: Календар"),
      starter: `<table>
  <caption>February 2027</caption>
  <thead>
    <tr>
      <th scope="col" abbr="Monday">Mo</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><time datetime="2027-02-01">1</time></td>
    </tr>
  </tbody>
</table>
`,
      solution: `<table>
  <caption>February 2027</caption>
  <thead>
    <tr>
      <th scope="col" abbr="Monday">Mo</th>
      <th scope="col" abbr="Tuesday">Tu</th>
      <th scope="col" abbr="Wednesday">We</th>
      <th scope="col" abbr="Thursday">Th</th>
      <th scope="col" abbr="Friday">Fr</th>
      <th scope="col" abbr="Saturday">Sa</th>
      <th scope="col" abbr="Sunday">Su</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><time datetime="2027-02-01">1</time></td>
      <td><time datetime="2027-02-02">2</time></td>
      <td><time datetime="2027-02-03">3</time></td>
      <td><time datetime="2027-02-04">4</time></td>
      <td><time datetime="2027-02-05">5</time></td>
      <td><time datetime="2027-02-06">6</time></td>
      <td><time datetime="2027-02-07">7</time></td>
    </tr>
    <tr>
      <td><time datetime="2027-02-08">8</time></td>
      <td><time datetime="2027-02-09">9</time></td>
      <td aria-current="date"><time datetime="2027-02-10">10</time></td>
      <td><time datetime="2027-02-11">11</time></td>
      <td><time datetime="2027-02-12">12</time></td>
      <td><time datetime="2027-02-13">13</time></td>
      <td><time datetime="2027-02-14">14</time></td>
    </tr>
  </tbody>
</table>
`,
      checks: [
        check("1", L("7 columns and 3 rows", "7 колонок і 3 рядки"), "grid(table, 7x3)"),
        check("2", L("Seven headers of days with full names", "Сім заголовків днів із повними назвами"), "7 thead th[scope=col][abbr]", "th[abbr=Sunday] ~ /^su$/i"),
        check("3", L("Fourteen dates for machines", "Чотирнадцять дат для машин"), "14 tbody td time", "time[datetime=\"2027-02-01\"] ~ /^1$/", "time[datetime=\"2027-02-14\"] ~ /^14$/"),
        check("4", L("Only the 10th is the current date", "Поточна дата — лише 10-те"), "1 [aria-current=date]", "td[aria-current=date] time[datetime=\"2027-02-10\"], td time[datetime=\"2027-02-10\"][aria-current=date]"),
      ],
    }),
    htmlPractice({
      slug: "gym-compare",
      title: L("Practice: A comparison of plans", "Практика: Порівняння тарифів"),
      solution: `<table>
  <caption>Plans</caption>
  <thead>
    <tr><td></td><th scope="col">Free</th><th scope="col">Pro</th></tr>
  </thead>
  <tbody>
    <tr><th scope="row">Projects</th><td>3</td><td>100</td></tr>
    <tr>
      <th scope="row">Support</th>
      <td><span role="img" aria-label="No">✗</span></td>
      <td><span role="img" aria-label="Yes">✓</span></td>
    </tr>
  </tbody>
  <tfoot>
    <tr><td></td><td><a href="/free">Choose Free</a></td><td><a href="/pro">Choose Pro</a></td></tr>
  </tfoot>
</table>
`,
      checks: [
        check("1", L("A table `Plans`, 3 by 4", "Таблиця `Plans`, 3 на 4"), "caption ~ /^plans$/i", "grid(table, 3x4)"),
        check("2", L("The headers of the plans and of the rows", "Заголовки тарифів і рядків"), "2 thead th[scope=col]", "2 tbody th[scope=row]"),
        check("3", L("The icons have a text", "Піктограми мають текст"), "[role=img][aria-label=No i] ~ /✗/", "[role=img][aria-label=Yes i] ~ /✓/"),
        check("4", L("The links in the footer", "Посилання в підвалі"), "tfoot a[href=\"/free\"] ~ /^choose free$/i", "tfoot a[href=\"/pro\"] ~ /^choose pro$/i"),
      ],
    }),
    htmlPractice({
      slug: "gym-grouped-report",
      title: L("Practice: A report by groups", "Практика: Звіт за групами"),
      solution: `<table>
  <caption>Staff</caption>
  <thead>
    <tr><th scope="col">Name</th><th scope="col">City</th><th scope="col">Age</th></tr>
  </thead>
  <tbody>
    <tr><th scope="rowgroup" colspan="3">Developers</th></tr>
    <tr><th scope="row">Olena</th><td>Kyiv</td><td>30</td></tr>
  </tbody>
  <tbody>
    <tr><th scope="rowgroup" colspan="3">Designers</th></tr>
    <tr><th scope="row">Ivan</th><td>Lviv</td><td>25</td></tr>
  </tbody>
</table>
`,
      checks: [
        check("1", L("A table `Staff`: 3 columns, 5 rows", "Таблиця `Staff`: 3 колонки, 5 рядків"), "caption ~ /^staff$/i", "grid(table, 3x5)"),
        check("2", L("Two bodies", "Два тіла"), "2 table > tbody"),
        check("3", L("The header of each group takes three columns", "Заголовок кожної групи займає три колонки"), "2 tbody > tr:first-child > th[scope=rowgroup][colspan=\"3\"]", "th[scope=rowgroup] ~ /^designers$/i"),
        check("4", L("Names are the headers of rows", "Імена — заголовки рядків"), "2 tbody th[scope=row]", "th[scope=row] ~ /^olena$/i"),
      ],
    }),
    htmlPractice({
      slug: "gym-select-rows",
      title: L("Practice: Rows with checkboxes", "Практика: Рядки з прапорцями"),
      starter: `<table>
  <thead>
    <tr><th scope="col">Name</th><th scope="col">City</th></tr>
  </thead>
  <tbody>
    <tr><th scope="row">Contoso</th><td>Kyiv</td></tr>
    <tr><th scope="row">Fabrikam</th><td>Lviv</td></tr>
  </tbody>
</table>
`,
      solution: `<div role="region" aria-label="Accounts" tabindex="0">
  <table>
    <thead>
      <tr>
        <td><input type="checkbox" aria-label="Select all"></td>
        <th scope="col">Name</th><th scope="col">City</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><input type="checkbox" name="id" value="1" aria-label="Select Contoso"></td>
        <th scope="row">Contoso</th><td>Kyiv</td>
      </tr>
      <tr>
        <td><input type="checkbox" name="id" value="2" aria-label="Select Fabrikam"></td>
        <th scope="row">Fabrikam</th><td>Lviv</td>
      </tr>
    </tbody>
  </table>
</div>
`,
      checks: [
        check("1", L("A region `Accounts` in the Tab order", "Область `Accounts` у порядку Tab"), "[role=region][aria-label=\"Accounts\" i][tabindex=\"0\"] table, section[aria-label=\"Accounts\" i][tabindex=\"0\"] table"),
        check("2", L("3 columns, 3 rows", "3 колонки, 3 рядки"), "grid(table, 3x3)"),
        check("3", L("`Select all` in the header", "`Select all` у шапці"), "thead tr > :first-child input[type=checkbox][aria-label=\"Select all\" i]"),
        check("4", L("A checkbox in each row with its own name", "У кожному рядку прапорець із власною назвою"), "tbody input[type=checkbox][name=id][value=\"1\"][aria-label=\"Select Contoso\" i]", "tbody input[type=checkbox][name=id][value=\"2\"][aria-label=\"Select Fabrikam\" i]"),
      ],
    }),
  ],
};
