document.addEventListener('DOMContentLoaded', () => {

    // --- SELETORES PRINCIPAIS ---
    const bookDetailsContainer = document.getElementById('book-details-container');
    const loadingMessage = document.getElementById('loading-message');
    
    // --- SELETORES DO MENU LATERAL ---
    const sidebar = document.getElementById('sidebar');
    const overlay = document.getElementById('overlay');
    const openBtn = document.getElementById('openSidebarBtn');
    const closeBtn = document.getElementById('closeSidebarBtn');
    const savedList = document.getElementById('savedBooksList');

    const API_KEY = 'AIzaSyAIKMRHNdftGR8zjCE-9rTcdUXGC5WGj2U';

    // --- FUNÇÕES DE BUSCA DO LIVRO ---

    const getBookIdFromURL = () => {
        const params = new URLSearchParams(window.location.search);
        return params.get('id');
    };

    const fetchBookDetails = async (bookId) => {
        if (!bookId) {
            bookDetailsContainer.innerHTML = '<p>ID do livro não encontrado.</p>';
            return;
        }

        try {
            const response = await fetch(`https://www.googleapis.com/books/v1/volumes/${bookId}?key=${API_KEY}`);
            const book = await response.json();
            
            if(loadingMessage) loadingMessage.classList.add('hidden'); 
            displayBookDetails(book);

        } catch (error) {
            if(loadingMessage) loadingMessage.classList.add('hidden');
            bookDetailsContainer.innerHTML = '<p>Erro ao carregar os detalhes do livro.</p>';
            console.error('Erro:', error);
        }
    };

    const displayBookDetails = (book) => {
        const bookInfo = book.volumeInfo;
        const title = bookInfo.title || 'Título não disponível';
        const authors = bookInfo.authors ? bookInfo.authors.join(', ') : 'Autor desconhecido';
        const coverImage = bookInfo.imageLinks?.medium || bookInfo.imageLinks?.thumbnail || 'img/3bookspng.png';
        const description = bookInfo.description || 'Descrição não disponível.';
        const bookId = book.id;

        let priceHTML = '<span class="price">Preço não disponível</span>';
        if (book.saleInfo && book.saleInfo.listPrice) {
            const price = book.saleInfo.listPrice.amount;
            const currency = book.saleInfo.listPrice.currencyCode;
            const formattedPrice = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: currency }).format(price);
            priceHTML = `<span class="price">${formattedPrice}</span>`;
        }
        
        document.title = title;

        // Lógica para verificar se já está salvo
        const savedBooks = JSON.parse(localStorage.getItem('savedBooks')) || [];
        const isSaved = savedBooks.some(b => b.id === bookId);
        const btnText = isSaved ? 'Livro Salvo' : 'Salvar Livro';
        const btnClass = isSaved ? 'saved' : '';
        const btnDisabled = isSaved ? 'disabled' : '';

        bookDetailsContainer.innerHTML = `
            <div class="book-cover">
                <img src="${coverImage}" alt="Capa do livro ${title}">
            </div>
            <div class="book-info">
                <h1>${title}</h1>
                <p class="author">por ${authors}</p>
                ${priceHTML}
                
                <button id="saveBookBtn" class="btn-save-book ${btnClass}" ${btnDisabled}>${btnText}</button>

                <div class="description">
                    ${description}
                </div>
            </div>
        `;

        // Adiciona evento de clique ao botão "Salvar" recém-criado
        const saveBtn = document.getElementById('saveBookBtn');
        if (!isSaved && saveBtn) {
            saveBtn.addEventListener('click', () => {
                saveBookToStorage({ id: bookId, title, coverImage });
                saveBtn.textContent = 'Livro Salvo';
                saveBtn.classList.add('saved');
                saveBtn.disabled = true;
                alert('Livro salvo com sucesso!');
                renderSavedBooks(); // Atualiza o menu lateral
            });
        }
    };

    // --- LÓGICA DO MENU LATERAL E LOCALSTORAGE ---

    // Função para salvar no navegador
    const saveBookToStorage = (bookObj) => {
        const books = JSON.parse(localStorage.getItem('savedBooks')) || [];
        if (!books.some(b => b.id === bookObj.id)) {
            books.push(bookObj);
            localStorage.setItem('savedBooks', JSON.stringify(books));
        }
    };

    // Função para mostrar a lista no menu
    const renderSavedBooks = () => {
        if (!savedList) return; // Segurança caso o elemento não exista
        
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

    // Abrir Menu
    if(openBtn) {
        openBtn.addEventListener('click', (e) => {
            e.preventDefault();
            sidebar.classList.add('active');
            overlay.classList.add('active');
            renderSavedBooks();
        });
    }

    // Fechar Menu
    const closeSidebar = () => {
        sidebar.classList.remove('active');
        overlay.classList.remove('active');
    };

    if(closeBtn) closeBtn.addEventListener('click', closeSidebar);
    if(overlay) overlay.addEventListener('click', closeSidebar);

    // --- INICIALIZAÇÃO ---
    const bookId = getBookIdFromURL();
    fetchBookDetails(bookId);

    // --- FUNÇÃO GLOBAL PARA REMOVER ---
    // Precisamos colocar no "window" para o onclick do HTML funcionar
    window.removeBook = (id) => {
        let books = JSON.parse(localStorage.getItem('savedBooks')) || [];
        books = books.filter(b => b.id !== id);
        localStorage.setItem('savedBooks', JSON.stringify(books));
        
        // Re-renderiza a lista
        renderSavedBooks();

        // Se estivermos vendo o livro que acabamos de remover, reseta o botão
        const saveBtn = document.getElementById('saveBookBtn');
        const currentId = getBookIdFromURL();
        if(saveBtn && currentId === id) {
            saveBtn.textContent = 'Salvar Livro';
            saveBtn.classList.remove('saved');
            saveBtn.disabled = false;
            // Recarrega a página para garantir que a lógica do botão se reinicie limpa
            location.reload();
        }
    };

});