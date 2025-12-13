class DragAndDrop {
  constructor() {
    this.dragArea = document.querySelector('.drag-area');
    this.fileInfo = document.querySelector('.file-info');
    this.fileInput = document.querySelector('#file-input');
    this.selectedFile = null;
    
    this.init();
  }
  
  init() {
    this.dragArea.addEventListener('dragover', this.handleDragOver.bind(this));
    this.dragArea.addEventListener('dragleave', this.handleDragLeave.bind(this));
    this.dragArea.addEventListener('drop', this.handleDrop.bind(this));
    
    this.dragArea.addEventListener('click', () => {
      this.fileInput.click();
    });
    
    this.fileInput.addEventListener('change', (e) => {
      this.handleFileSelect(e.target.files[0]);
    });
  }
  
  handleDragOver(e) {
    e.preventDefault();
    e.stopPropagation();
    this.dragArea.classList.add('dragover');
  }
  
  handleDragLeave(e) {
    e.preventDefault();
    e.stopPropagation();
    this.dragArea.classList.remove('dragover');
  }
  
  handleDrop(e) {
    e.preventDefault();
    e.stopPropagation();
    this.dragArea.classList.remove('dragover');
    
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      this.handleFileSelect(files[0]);
    }
  }
  
  handleFileSelect(file) {
    if (!file.type.match('image.*')) {
      this.showError('Por favor, selecciona solo archivos de imagen');
      return;
    }
    
    const maxSize = 5 * 1024 * 1024; // 5MB
    if (file.size > maxSize) {
      this.showError('La imagen es muy grande. Máximo 5MB');
      return;
    }
    
    this.selectedFile = file;
    
    this.showFileInfo(file);
    
    this.previewImage(file);
    
    this.dispatchFileChangeEvent(file);
  }
  
  showFileInfo(file) {
    const fileName = file.name;
    const fileSize = this.formatFileSize(file.size);
    
    this.fileInfo.textContent = `${fileName} (${fileSize})`;
    this.fileInfo.classList.add('show');
    
    this.dragArea.classList.remove('error');
    this.dragArea.classList.add('success');
  }
  
  showError(message) {
    this.fileInfo.textContent = message;
    this.fileInfo.classList.add('show');
    this.dragArea.classList.remove('success');
    this.dragArea.classList.add('error');
    setTimeout(() => {
      this.fileInfo.classList.remove('show');
      this.dragArea.classList.remove('error');
    }, 5000);
  }
  
  formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }
  
  previewImage(file) {
    const reader = new FileReader();
    
    reader.onload = (e) => {
      const img = document.createElement('img');
      img.src = e.target.result;
      img.style.maxWidth = '100px';
      img.style.maxHeight = '100px';
      img.style.objectFit = 'cover';
      img.style.borderRadius = '5px';
      const icon = document.querySelector('.drag-icon');
      icon.style.display = 'none';
      icon.parentNode.insertBefore(img, icon.nextSibling);
    };
    
    reader.readAsDataURL(file);
  }
  
  dispatchFileChangeEvent(file) {
    const event = new CustomEvent('fileSelected', {
      detail: {
        file: file,
        name: file.name,
        size: file.size,
        type: file.type,
        path: file.name, 
        lastModified: file.lastModified
      }
    });
    
    document.dispatchEvent(event);
  }
  getSelectedFile() {
    return this.selectedFile;
  }
  
  clearSelection() {
    this.selectedFile = null;
    this.fileInfo.classList.remove('show');
    this.dragArea.classList.remove('success');
    this.fileInput.value = '';
    const img = this.dragArea.querySelector('img:not(.drag-icon)');
    if (img) img.remove();
    const icon = document.querySelector('.drag-icon');
    if (icon) icon.style.display = 'block';
  }
}


document.addEventListener('DOMContentLoaded', () => {
  const dragAndDrop = new DragAndDrop();
  window.dragAndDrop = dragAndDrop;
});