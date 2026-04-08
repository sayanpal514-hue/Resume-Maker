document.addEventListener('DOMContentLoaded', () => {
    // Basic Info Mapping
    const mappings = {
        'fullName': 'preview-name',
        'jobTitle': 'preview-title',
        'email': 'preview-email',
        'phone': 'preview-phone',
        'location': 'preview-location',
        'website': 'preview-website',
        'summary': 'preview-summary'
    };

    // Add event listeners for basic fields
    for (const [inputId, previewId] of Object.entries(mappings)) {
        const inputEl = document.getElementById(inputId);
        const previewEl = document.getElementById(previewId);
        
        if (inputEl && previewEl) {
            inputEl.addEventListener('input', (e) => {
                previewEl.textContent = e.target.value || '';
            });
            // Initial sync
            previewEl.textContent = inputEl.value || '';
        }
    }

    // Skills dynamic update
    const skillsInput = document.getElementById('skills');
    const previewSkills = document.getElementById('preview-skills');
    
    const updateSkills = () => {
        const skillsArray = skillsInput.value.split(',').map(s => s.trim()).filter(s => s !== '');
        previewSkills.innerHTML = '';
        skillsArray.forEach(skill => {
            const span = document.createElement('span');
            span.className = 'skill-tag';
            span.textContent = skill;
            previewSkills.appendChild(span);
        });
    };
    
    if (skillsInput) {
        skillsInput.addEventListener('input', updateSkills);
        updateSkills(); // Initial sync
    }

    // Dynamic Lists (Experience and Education)
    class DynamicList {
        constructor(config) {
            this.container = document.getElementById(config.containerId);
            this.previewContainer = document.getElementById(config.previewContainerId);
            this.addButton = document.getElementById(config.addButtonId);
            this.templateFields = config.templateFields;
            this.renderPreviewItem = config.renderPreviewItem;
            this.items = [];
            this.idCounter = 0;

            this.addButton.addEventListener('click', () => this.addItem());
        }

        addItem(initialData = null) {
            const id = this.idCounter++;
            const data = initialData || this.getEmptyData();
            this.items.push({ id, ...data });
            this.renderEditorItem(id, data);
            this.updatePreview();
        }

        removeItem(id) {
            this.items = this.items.filter(item => item.id !== id);
            const editorItem = this.container.querySelector(`[data-id="${id}"]`);
            if (editorItem) editorItem.remove();
            this.updatePreview();
        }

        updateItemData(id, field, value) {
            const item = this.items.find(i => i.id === id);
            if (item) {
                item[field] = value;
                this.updatePreview();
            }
        }

        getEmptyData() {
            const data = {};
            this.templateFields.forEach(f => { data[f.name] = ''; });
            return data;
        }

        renderEditorItem(id, data) {
            const itemDiv = document.createElement('div');
            itemDiv.className = 'dynamic-item';
            itemDiv.setAttribute('data-id', id);

            // Remove Button
            const removeBtn = document.createElement('button');
            removeBtn.className = 'remove-btn';
            removeBtn.innerHTML = '&times; Remove';
            removeBtn.onclick = () => this.removeItem(id);
            itemDiv.appendChild(removeBtn);

            // Inputs
            this.templateFields.forEach(field => {
                const group = document.createElement('div');
                group.className = 'input-group';

                const label = document.createElement('label');
                label.textContent = field.label;
                
                let input;
                if (field.type === 'textarea') {
                    input = document.createElement('textarea');
                    input.rows = 4;
                } else {
                    input = document.createElement('input');
                    input.type = field.type || 'text';
                }
                
                input.placeholder = field.placeholder;
                input.value = data[field.name];
                
                input.addEventListener('input', (e) => {
                    this.updateItemData(id, field.name, e.target.value);
                });

                group.appendChild(label);
                group.appendChild(input);
                itemDiv.appendChild(group);
            });

            this.container.appendChild(itemDiv);
        }

        updatePreview() {
            this.previewContainer.innerHTML = '';
            this.items.forEach(item => {
                const html = this.renderPreviewItem(item);
                const el = document.createElement('div');
                el.className = 'preview-item';
                el.innerHTML = html;
                this.previewContainer.appendChild(el);
            });
        }
    }

    // Initialize Experience
    const experienceList = new DynamicList({
        containerId: 'experience-container',
        previewContainerId: 'preview-experience',
        addButtonId: 'add-experience',
        templateFields: [
            { name: 'role', label: 'Job Title', placeholder: 'Senior Developer' },
            { name: 'company', label: 'Company / Employer', placeholder: 'Tech Corp Inc.' },
            { name: 'dates', label: 'Dates', placeholder: 'Jan 2020 - Present' },
            { name: 'description', label: 'Description', placeholder: 'Describe your responsibilities and achievements...', type: 'textarea' }
        ],
        renderPreviewItem: (item) => `
            <div class="preview-item-header">
                <span class="preview-item-title">${item.role || 'Job Title'}</span>
                <span class="preview-item-date">${item.dates || 'Dates'}</span>
            </div>
            <div class="preview-item-subtitle">${item.company || 'Company Name'}</div>
            <ul class="preview-item-desc">
                ${(item.description || '').split('\n').filter(line => line.trim()).map(line => `<li>${line}</li>`).join('') || '<li>Description of responsibilities and achievements goes here.</li>'}
            </ul>
        `
    });

    // Add dummy experience to start
    experienceList.addItem({
        role: 'Senior Software Engineer',
        company: 'Tech Solutions Inc.',
        dates: '2020 - Present',
        description: 'Lead a team of 5 developers to create a scalable e-commerce platform.\nImproved loading performance by 40%.\nArchitected microservices using Node.js and Docker.'
    });

    // Initialize Education
    const educationList = new DynamicList({
        containerId: 'education-container',
        previewContainerId: 'preview-education',
        addButtonId: 'add-education',
        templateFields: [
            { name: 'degree', label: 'Degree / Program', placeholder: 'BSc Computer Science' },
            { name: 'school', label: 'Institution / School', placeholder: 'University of Technology' },
            { name: 'dates', label: 'Dates', placeholder: '2016 - 2020' }
        ],
        renderPreviewItem: (item) => `
            <div class="preview-item-header">
                <span class="preview-item-title">${item.degree || 'Degree name'}</span>
                <span class="preview-item-date">${item.dates || 'Dates'}</span>
            </div>
            <div class="preview-item-subtitle">${item.school || 'Institution name'}</div>
        `
    });

    // Add dummy education to start
    educationList.addItem({
        degree: 'Bachelor of Science in Computer Science',
        school: 'State University',
        dates: '2016 - 2020'
    });

    // PDF Download Generation
    const downloadBtn = document.getElementById('download-btn');
    downloadBtn.addEventListener('click', () => {
        const element = document.getElementById('resume-preview');
        
        // Temporarily adjust styles to ensure exact A4 scale for html2pdf
        const originalTransform = element.style.transform;
        element.style.transform = 'none';

        const opt = {
            margin:       0,
            filename:     'Resume.pdf',
            image:        { type: 'jpeg', quality: 0.98 },
            html2canvas:  { scale: 2, useCORS: true, logging: false },
            jsPDF:        { unit: 'cm', format: 'a4', orientation: 'portrait' }
        };

        html2pdf().set(opt).from(element).save().then(() => {
            // Restore origin transform if any
            element.style.transform = originalTransform;
        });
    });

});
