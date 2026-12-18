// Example heading interaction for MkDocs Material
document.addEventListener('DOMContentLoaded', function() {
  const isFilePreview = window.location.protocol === 'file:';
  if (isFilePreview) {
    document.documentElement.classList.add('file-preview-no-search');
  }

  // Turn lab observation tables into browser-fillable note sheets.
  document.querySelectorAll('.md-typeset table').forEach(function(table, tableIndex) {
    const headers = Array.from(table.querySelectorAll('thead th')).map(function(header) {
      return header.textContent.trim().toLowerCase();
    });
    const notesColumn = headers.indexOf('notes');
    if (notesColumn === -1) return;

    const storageKey = 'capsense-training-notes:' + window.location.pathname + ':' + tableIndex;
    let savedValues = {};
    try {
      savedValues = JSON.parse(window.localStorage.getItem(storageKey) || '{}');
    } catch (error) {
      savedValues = {};
    }

    const noteColumns = headers.map(function(_header, columnIndex) {
      return columnIndex;
    });
    table.querySelectorAll('tbody tr').forEach(function(row, rowIndex) {
      noteColumns.forEach(function(columnIndex) {
        const cell = row.children[columnIndex];
        if (!cell || cell.textContent.trim() !== '') return;

        const fieldKey = rowIndex + ':' + columnIndex;
        const field = document.createElement('textarea');
        field.className = 'training-note-field';
        field.rows = 2;
        field.placeholder = 'Enter notes';
        field.value = savedValues[fieldKey] || '';
        field.setAttribute('aria-label', headers[columnIndex] + ' for trial ' + (rowIndex + 1));
        field.addEventListener('input', function() {
          savedValues[fieldKey] = field.value;
          try {
            window.localStorage.setItem(storageKey, JSON.stringify(savedValues));
          } catch (error) {
            // Browser privacy settings may disable local storage.
          }
        });
        cell.replaceChildren(field);
      });
    });

    const clearButton = document.createElement('button');
    clearButton.type = 'button';
    clearButton.className = 'training-notes-clear';
    clearButton.textContent = 'Clear saved notes';
    clearButton.addEventListener('click', function() {
      table.querySelectorAll('.training-note-field').forEach(function(field) {
        field.value = '';
      });
      savedValues = {};
      try {
        window.localStorage.removeItem(storageKey);
      } catch (error) {
        // Browser privacy settings may disable local storage.
      }
    });
    table.parentNode.insertBefore(clearButton, table);
  });

  const headings = document.querySelectorAll('.md-typeset h2, .md-typeset h3');
  
  headings.forEach(heading => {
    heading.addEventListener('click', function(e) {
      // Don't trigger on anchor link clicks
      if (e.target.tagName === 'A') return;
      
      this.classList.toggle('collapsed');
      
      // Collapse/expand all siblings until the next heading of same or higher level
      let sibling = this.nextElementSibling;
      const currentLevel = parseInt(this.tagName[1]);
      
      while (sibling) {
        // Stop at headings of same or higher level
        if (sibling.tagName && /^H[1-3]$/.test(sibling.tagName)) {
          const siblingLevel = parseInt(sibling.tagName[1]);
          if (siblingLevel <= currentLevel) break;
        }
        
        if (this.classList.contains('collapsed')) {
          sibling.style.display = 'none';
        } else {
          sibling.style.display = '';
        }
        
        sibling = sibling.nextElementSibling;
      }
    });
  });

  // Handle code block copy to clipboard for offline/file protocol
  document.addEventListener('click', function(e) {
    const button = e.target.closest('.md-clipboard');
    if (!button) return;

    if (!navigator.clipboard) {
      let text = button.getAttribute('data-clipboard-text');
      if (!text) {
        // Fallback to searching the surrounding code block
        const container = button.closest('.highlight') || button.closest('pre') || button.closest('.md-code') || button.parentNode;
        if (container) {
          const codeEl = container.querySelector('td.code pre code') || 
                         container.querySelector('td.code code') || 
                         container.querySelector('.code code') || 
                         container.querySelector('pre code') || 
                         container.querySelector('code');
          if (codeEl) {
            text = codeEl.textContent;
          }
        }
      }

      if (text) {
        // Create temporary textarea
        const textArea = document.createElement("textarea");
        textArea.value = text;
        textArea.style.position = "fixed";
        textArea.style.top = "0";
        textArea.style.left = "0";
        textArea.style.width = "2em";
        textArea.style.height = "2em";
        textArea.style.padding = "0";
        textArea.style.border = "none";
        textArea.style.outline = "none";
        textArea.style.boxShadow = "none";
        textArea.style.background = "transparent";
        textArea.style.opacity = "0";
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();

        try {
          const successful = document.execCommand('copy');
          if (successful) {
            const originalTitle = button.getAttribute('title') || 'Copy to clipboard';
            const originalLabel = button.getAttribute('aria-label') || 'Copy to clipboard';
            
            button.setAttribute('title', 'Copied to clipboard');
            button.setAttribute('aria-label', 'Copied to clipboard');
            button.classList.add('md-clipboard--copied');
            
            setTimeout(() => {
              button.setAttribute('title', originalTitle);
              button.setAttribute('aria-label', originalLabel);
              button.classList.remove('md-clipboard--copied');
            }, 2000);
          }
        } catch (err) {
          console.error('Offline copy to clipboard failed:', err);
        }

        document.body.removeChild(textArea);
        e.preventDefault();
        e.stopPropagation();
      }
    }
  }, true);
});