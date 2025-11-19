document.addEventListener('DOMContentLoaded', () => {

    const searchButton = document.getElementById('searchButton');
    const searchInput = document.getElementById('searchInput');
    const resultsGrid = document.getElementById('results-grid');
    const loadingMessage = document.getElementById('loading-message');

    
    const API_KEY = 'AIzaSyAIKMRHNdftGR8zjCE-9rTcdUXGC5WGj2U';

    
    const fetchBooks = async () => {
        const query = searchInput.value;
        if (query.trim() === '') {
            alert('Por favor, digite algo para buscar.');
            return;
        }

        
        resultsGrid.innerHTML = '';
        loadingMessage.classList.remove('hidden');

        try {
            const response = await fetch(`https://www.googleapis.com/books/v1/volumes?q=${query}&key=${API_KEY}&maxResults=20`);
            const data = await response.json();

            loadingMessage.classList.add('hidden'); 

            if (data.items && data.items.length > 0) {
                displayBooks(data.items);
            } else {
                resultsGrid.innerHTML = '<p>Nenhum livro encontrado.</p>';
            }
        } catch (error) {
            loadingMessage.classList.add('hidden');
            resultsGrid.innerHTML = '<p>Ocorreu um erro ao buscar. Tente novamente.</p>';
            console.error('Erro na busca:', error);
        }
    };

    
  const displayBooks = (books) => {
    resultsGrid.innerHTML = ''; 
    books.forEach(book => {
        const bookId = book.id; 
        const bookInfo = book.volumeInfo;
        const thumbnail = bookInfo.imageLinks?.thumbnail || 'https://via.placeholder.com/150x200.png?text=No+Cover';
        const title = bookInfo.title;
        const author = bookInfo.authors ? bookInfo.authors.join(', ') : 'Autor desconhecido';

       
        const bookLink = document.createElement('a');
        bookLink.href = `book.html?id=${bookId}`; 
        bookLink.classList.add('book-card-link'); 
        bookLink.innerHTML = `
            <div class="book-card">
                <img src="${thumbnail}" alt="Capa do livro ${title}">
                <h3>${title}</h3>
                <p>${author}</p>
            </div>
        `;
        resultsGrid.appendChild(bookLink);
    });
};

    
    searchButton.addEventListener('click', fetchBooks);
    searchInput.addEventListener('keypress', (event) => {
        if (event.key === 'Enter') {
            fetchBooks();
        }
    });

    // ... (seu código de busca existe aqui)

    // --- LÓGICA DO MENU LATERAL (Cópia similar ao book.js para funcionar na home) ---
    const sidebar = document.getElementById('sidebar');
    const overlay = document.getElementById('overlay');
    const openBtn = document.getElementById('openSidebarBtn');
    const closeBtn = document.getElementById('closeSidebarBtn');
    const savedList = document.getElementById('savedBooksList');

    if(openBtn) {
        openBtn.addEventListener('click', (e) => {
            e.preventDefault();
            sidebar.classList.add('active');
            overlay.classList.add('active');
            renderSavedBooks();
        });
    }

    const closeSidebar = () => {
        sidebar.classList.remove('active');
        overlay.classList.remove('active');
    };

    if(closeBtn) closeBtn.addEventListener('click', closeSidebar);
    if(overlay) overlay.addEventListener('click', closeSidebar);

    const renderSavedBooks = () => {
        const books = JSON.parse(localStorage.getItem('savedBooks')) || [];
        savedList.innerHTML = '';

        if (books.length === 0) {
            savedList.innerHTML = '<li style="padding:10px; text-align:center">Nenhum livro salvo.</li>';
            return;
        }

        books.forEach(book => {
            const li = document.createElement('li');
            li.classList.add('saved-book-item');
            li.innerHTML = `
                <img src="${book.coverImage}" alt="${book.title}">
                <div class="saved-book-info">
                    <h4>${book.title}</h4>
                    <a href="book.html?id=${book.id}">Ver Detalhes</a>
                    <br>
                    <button class="remove-btn" onclick="removeBook('${book.id}')">Remover</button>
                </div>
            `;
            savedList.appendChild(li);
        });
    };

    // Torna a função removeBook global também aqui
    window.removeBook = (id) => {
        let books = JSON.parse(localStorage.getItem('savedBooks')) || [];
        books = books.filter(b => b.id !== id);
        localStorage.setItem('savedBooks', JSON.stringify(books));
        renderSavedBooks();
    };

});