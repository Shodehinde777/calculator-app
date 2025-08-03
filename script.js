class Calculator {
  constructor() {
    this._input = document.getElementById('calc-box');
    this._buttons = document.querySelectorAll('button');
    this._radios = document.querySelectorAll('input[name="theme"]');
    this._body = document.querySelector('body');
    this._calc = document.querySelector('.calc');
    this._theme = document.querySelector('.theme');
    this._themeNumbers = document.querySelectorAll('.theme-numbers span');
    this._keyEqual = document.querySelector('.key-equal');
    this._toggle = document.querySelector('.toggle');
    this._slider = document.querySelector('.slider');

    this._allButtons();
    this._themeSwitcher();

    // 🌟 Load saved theme on refresh
    const savedTheme = localStorage.getItem('theme') || 'theme-1';
    if (savedTheme) {
      document.getElementById(savedTheme).checked = true;
      this._applyTheme(savedTheme);
    }

    // 🌟 Load saved inputs on refresh
    const savedInput = localStorage.getItem('inputValue') || '0';
    if (savedInput) {
      this._input.value = this._formatEachNumber(savedInput);
    }

    // KEYBOARD FUNCTIONS

    // keyboard function for enter
    document.addEventListener('keydown', e => {
      if (e.key === 'Enter') {
        this._evaluateInput();
      }
      // keyboard function for delete
      else if (e.key === 'Delete') {
        this._input.value = this._input.value.slice(0, -1) || 0;
      } // keyboard function for reset
      else if (e.key === 'Escape') {
        this._input.value = '0';
        localStorage.setItem('inputValue', '0');
      }
    });

    // ALLOWED AND UNALLOWED KEYS
    this._input.addEventListener('keydown', e => {
      const allowedKeys = [
        '0',
        '1',
        '2',
        '3',
        '4',
        '5',
        '6',
        '7',
        '8',
        '9',
        '+',
        '-',
        '*',
        '/',
        '.',
        // 'Backspace',
        'Delete',
        'ArrowLeft',
        'ArrowRight',
        'Enter',
      ];

      if (!allowedKeys.includes(e.key)) {
        e.preventDefault(); // Stop letters and other keys
      }
      // Prevent inserting numbers before the first character
      const cursorAtStart = this._input.selectionStart === 0;
      const isDigit = /^\d$/.test(e.key);
      const raw = this._input.value.replace(/,/g, '');
      if (cursorAtStart && isDigit && raw.startsWith('0') && raw.length === 1) {
        e.preventDefault(); // only block if it's JUST a single zero
      }
    });

    //block pasting invalid values
    this._input.addEventListener('paste', e => {
      const pasted = e.clipboardData.getData('text');
      if (!/^[0-9+\-*/.]+$/.test(pasted)) {
        e.preventDefault(); // cancel the paste
      }
    });
    this._input.addEventListener('input', () => {
      const rawValue = this._input.value.replace(/,/g, ''); // remove commas
      const cursorPos = this._input.selectionStart;

      // Insert "0." if user starts with "."
      const fixedStart = rawValue.replace(/^\.{1}/, '0.');

      // Remove leading zeros (but keep "0." pattern)
      const cleanedValue = /^0\d/.test(fixedStart)
        ? fixedStart.replace(/^0+/, '')
        : fixedStart;

      const formatted = this._formatEachNumber(cleanedValue);

      // Update input value
      this._input.value = formatted;

      // Try to restore cursor near where it was
      const diff = formatted.length - cleanedValue.length;
      this._input.setSelectionRange(cursorPos + diff, cursorPos + diff);

      // Save input without commas
      localStorage.setItem('inputValue', cleanedValue);
    });
  }

  _allButtons() {
    this._buttons.forEach(btn => {
      btn.addEventListener('click', () => {
        const value = btn.textContent.trim();
        let inputChanged = false;

        if (btn.classList.contains('key')) {
          const clean = this._input.value.replace(/,/g, '');

          // Replace starting "0" with digit
          if (clean === '0' && /^\d$/.test(value)) {
            this._input.value = value;
          } else {
            this._input.value = clean + value;
          }

          inputChanged = true;
        } else if (btn.classList.contains('del')) {
          const clean = this._input.value.replace(/,/g, '');
          this._input.value = clean.slice(0, -1) || '0';
          inputChanged = true;
        } else if (btn.classList.contains('reset')) {
          this._input.value = '0';
          inputChanged = true;
        } else if (btn.classList.contains('equal')) {
          this._evaluateInput();
          inputChanged = false; // Already handled inside _evaluateInput
        }

        if (inputChanged) {
          const clean = this._input.value.replace(/,/g, '');
          const formatted = this._formatEachNumber(clean);
          this._input.value = formatted;
          localStorage.setItem('inputValue', clean);
        }
      });
    });
  }

  _formatEachNumber(expression) {
    return expression.replace(/\d+(\.\d+)?/g, match => {
      const num = Number(match.replace(/,/g, ''));
      return isNaN(num) ? match : num.toLocaleString('en-US');
    });
  }

  _evaluateInput() {
    try {
      const expression = this._input.value.replace(/,/g, '').replace(/x/g, '*');
      if (!expression) return; //no empty value
      //Replacing x with * lets users type x for multiplication.

      const result = eval(expression); //eval() is fine for only local apps
      this._input.value = this._formatWithCommas(result);
      localStorage.setItem('inputValue', this._input.value.replace(/,/g, '')); // ✅ Save result
    } catch (err) {
      this._input.value = 'Syntax Error';
      this._input.classList.add('error');

      // remove error after 2s
      setTimeout(() => {
        this._input.classList.remove('error');
        this._input.value = '0'; // Clear error
      }, 2000);
    }
  }

  _formatWithCommas(value) {
    const number = Number(value);
    if (isNaN(number)) return value;

    const [intPart, decimalPart] = number
      .toFixed(10) // avoid weird float imprecision
      .replace(/\.?0+$/, '') // remove trailing zeroes
      .split('.');

    const withCommas = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',');

    return decimalPart ? `${withCommas}.${decimalPart}` : withCommas;
  }

  _themeSwitcher() {
    this._radios.forEach(radio => {
      radio.addEventListener('change', e => {
        const selectedTheme = e.target.id;
        localStorage.setItem('theme', selectedTheme);
        this._applyTheme(selectedTheme);
      });
    });
  }

  //e.target.id now selectedTheme then themeId

  _applyTheme(themeId) {
    // Always remove previous theme classes
    this._body.classList.remove('theme-1', 'theme-2', 'theme-3');

    // Reset manually set styles
    this._input.style.backgroundColor = '';
    this._input.style.color = '';
    this._themeNumbers.forEach(span => {
      span.style.color = '';
    });
    this._theme.style.color = '';
    this._calc.style.color = '';
    // this._keyEqual.style.color = '';
    this._toggle.style.backgroundColor = '';
    this._slider.style.backgroundColor = '';

    //theme 1
    if (themeId === 'theme-1') {
      this._body.classList.add('theme-1');

      //theme 2
    } else if (themeId === 'theme-2') {
      this._body.classList.add('theme-2');
      this._calc.style.color = '#000';
      this._themeNumbers.forEach(span => {
        span.style.color = '#000';
      });
      this._theme.style.color = '#000';
      this._input.style.backgroundColor = '#eee';
      this._input.style.color = '#000';
      this._toggle.style.backgroundColor = 'hsl(0, 5%, 81%)';
      this._slider.style.backgroundColor = ' rgb(169, 72, 37)';

      //theme 3
    } else if (themeId === 'theme-3') {
      this._body.classList.add('theme-3');
      this._calc.style.color = 'hsl(52, 100%, 62%)';
      this._themeNumbers.forEach(span => {
        span.style.color = 'hsl(52, 100%, 62%)';
      });
      this._theme.style.color = 'hsl(52, 100%, 62%)';
      this._input.style.backgroundColor = 'hsla(268, 66%, 14%, 0.93)';
      this._input.style.color = 'hsl(52, 100%, 62%)';
      // this._keyEqual.style.color = '#000';
      this._toggle.style.backgroundColor = 'hsl(268, 75%, 9%)';
      this._slider.style.backgroundColor = 'cyan';
    }
  }
}
const calculatorApp = new Calculator(); //instatiation
