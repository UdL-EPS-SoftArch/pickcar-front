Feature: Money formatting
  The backend stores amounts in integer cents. The UI shows them as EUR
  and turns what the user types back into cents without floats.

  Scenario Outline: Cents are shown as euros
    When I format <cents> cents
    Then the formatted amount is "<text>"

    Examples:
      | cents   | text       |
      | 0       | 0,00 €     |
      | 1       | 0,01 €     |
      | 1250    | 12,50 €    |
      | -1250   | -12,50 €   |
      | 1234567 | 12.345,67 € |
      | null    | —          |

  Scenario Outline: Typed amounts become integer cents
    When I parse the amount "<input>"
    Then the amount in cents is <cents>

    Examples:
      | input    | cents  |
      | 12,50    | 1250   |
      | 12.5     | 1250   |
      | 7        | 700    |
      | € 7,05   | 705    |
      | 1.234,56 | 123456 |
      | 0,1      | 10     |
      | 12,505   | null   |
      | -3       | null   |
      | abc      | null   |
      |          | null   |
