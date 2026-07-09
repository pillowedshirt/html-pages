(function () {
  var mobileQuery = window.matchMedia('(max-width:760px)');
  var decks = Array.prototype.slice.call(document.querySelectorAll('.mrm-home-swipe-deck[data-mrm-mobile-deck]'));
  if(!decks.length) return;

  function clamp(value, min, max){
    return Math.min(max, Math.max(min, value));
  }

  function getCards(deck){
    return Array.prototype.slice.call(deck.querySelectorAll('.mrm-mobile-deck-card'));
  }

  function updateSwipeCue(deck){
    var cue = deck.querySelector('.mrm-home-swipe-cue');
    var cards = getCards(deck);
    var activeIndex = Number(deck.dataset.activeIndex || 0);
    if(!cue || !cards.length) return;

    if(activeIndex >= cards.length - 1){
      cue.classList.add('is-hidden');
    } else {
      cue.classList.remove('is-hidden');
    }
  }

  function clearCardState(card){
    card.classList.remove('is-active', 'is-before', 'is-after');
    card.style.transition = '';
  }

  function setCardInstant(card, transform, opacity, zIndex){
    card.style.transform = transform;
    card.style.opacity = opacity;
    card.style.zIndex = zIndex;
  }

  function measureDeck(deck){
    var stage = deck.querySelector('.mrm-mobile-deck-stage');
    var cards = getCards(deck);
    if(!stage || !cards.length) return;

    var maxHeight = 0;

    cards.forEach(function(card){
      clearCardState(card);
      card.style.visibility = 'hidden';
      card.style.position = 'absolute';
      card.style.inset = '0';
      card.style.opacity = '1';
      card.style.transform = 'rotateY(0deg) translate3d(0,0,0)';
      maxHeight = Math.max(maxHeight, Math.ceil(card.scrollHeight || card.offsetHeight || 0));
    });

    stage.style.height = maxHeight + 'px';

    cards.forEach(function(card){
      card.style.visibility = '';
    });
  }

  function applyRestingState(deck){
    var cards = getCards(deck);
    var activeIndex = Number(deck.dataset.activeIndex || 0);

    cards.forEach(function(card, index){
      clearCardState(card);

      if(index === activeIndex){
        card.classList.add('is-active');
        setCardInstant(card, 'rotateY(0deg) translate3d(0,0,0)', '1', '3');
      } else if(index < activeIndex){
        card.classList.add('is-before');
        setCardInstant(card, 'rotateY(-90deg) translate3d(-18px,0,0)', '0', '1');
      } else {
        card.classList.add('is-after');
        setCardInstant(card, 'rotateY(90deg) translate3d(18px,0,0)', '0', '1');
      }
    });

    updateSwipeCue(deck);
  }

  function animateTo(deck, newIndex, direction){
    var cards = getCards(deck);
    var currentIndex = Number(deck.dataset.activeIndex || 0);

    if(deck.dataset.animating === 'true') return;
    if(newIndex === currentIndex) return;
    if(newIndex < 0 || newIndex >= cards.length) return;

    var currentCard = cards[currentIndex];
    var nextCard = cards[newIndex];
    if(!currentCard || !nextCard) return;

    deck.dataset.animating = 'true';

    cards.forEach(function(card){
      clearCardState(card);
    });

    currentCard.style.transition = 'transform 420ms ease, opacity 420ms ease';
    nextCard.style.transition = 'transform 420ms ease, opacity 420ms ease';

    if(direction === 'forward'){
      currentCard.classList.add('is-active');
      nextCard.classList.add('is-active');

      setCardInstant(currentCard, 'rotateY(0deg) translate3d(0,0,0)', '1', '3');
      setCardInstant(nextCard, 'rotateY(90deg) translate3d(18px,0,0)', '0', '2');

      requestAnimationFrame(function(){
        requestAnimationFrame(function(){
          currentCard.style.transform = 'rotateY(-90deg) translate3d(-18px,0,0)';
          currentCard.style.opacity = '0';

          nextCard.style.transform = 'rotateY(0deg) translate3d(0,0,0)';
          nextCard.style.opacity = '1';
        });
      });
    } else {
      currentCard.classList.add('is-active');
      nextCard.classList.add('is-active');

      setCardInstant(currentCard, 'rotateY(0deg) translate3d(0,0,0)', '1', '3');
      setCardInstant(nextCard, 'rotateY(-90deg) translate3d(-18px,0,0)', '0', '2');

      requestAnimationFrame(function(){
        requestAnimationFrame(function(){
          currentCard.style.transform = 'rotateY(90deg) translate3d(18px,0,0)';
          currentCard.style.opacity = '0';

          nextCard.style.transform = 'rotateY(0deg) translate3d(0,0,0)';
          nextCard.style.opacity = '1';
        });
      });
    }

    window.setTimeout(function(){
      deck.dataset.activeIndex = String(newIndex);
      deck.dataset.animating = 'false';
      applyRestingState(deck);
    }, 430);
  }

  function bindSwipe(deck){
    var stage = deck.querySelector('.mrm-mobile-deck-stage');
    var cards = getCards(deck);
    if(!stage || !cards.length) return;

    var startX = 0;
    var startY = 0;
    var tracking = false;

    stage.addEventListener('touchstart', function(event){
      if(!mobileQuery.matches) return;
      if(!event.touches || !event.touches.length) return;

      var touch = event.touches[0];
      startX = touch.clientX;
      startY = touch.clientY;
      tracking = true;
    }, { passive:true });

    stage.addEventListener('touchend', function(event){
      if(!mobileQuery.matches) return;
      if(!tracking) return;
      if(!event.changedTouches || !event.changedTouches.length) return;

      tracking = false;

      var touch = event.changedTouches[0];
      var dx = touch.clientX - startX;
      var dy = touch.clientY - startY;

      var absX = Math.abs(dx);
      var absY = Math.abs(dy);

      if(absX < 40) return;
      if(absX <= absY) return;

      var currentIndex = Number(deck.dataset.activeIndex || 0);

      if(dx < 0){
        animateTo(deck, clamp(currentIndex + 1, 0, cards.length - 1), 'forward');
      } else {
        animateTo(deck, clamp(currentIndex - 1, 0, cards.length - 1), 'backward');
      }
    }, { passive:true });
  }

  function initDeck(deck){
    if(!mobileQuery.matches){
      var cards = getCards(deck);
      var stage = deck.querySelector('.mrm-mobile-deck-stage');
      var cue = deck.querySelector('.mrm-home-swipe-cue');

      if(stage){
        stage.style.height = '';
      }

      if(cue){
        cue.classList.remove('is-hidden');
      }

      cards.forEach(function(card){
        card.classList.remove('is-active', 'is-before', 'is-after');
        card.style.transform = '';
        card.style.opacity = '';
        card.style.zIndex = '';
        card.style.transition = '';
        card.style.visibility = '';
      });

      return;
    }

    if(!deck.dataset.bound){
      deck.dataset.bound = 'true';
      deck.dataset.activeIndex = '0';
      deck.dataset.animating = 'false';
      bindSwipe(deck);
    }

    measureDeck(deck);
    applyRestingState(deck);
  }

  function initAll(){
    decks.forEach(initDeck);
  }

  window.addEventListener('resize', initAll);
  window.addEventListener('orientationchange', initAll);
  window.addEventListener('load', initAll);

  if(mobileQuery.addEventListener){
    mobileQuery.addEventListener('change', initAll);
  } else if(mobileQuery.addListener){
    mobileQuery.addListener(initAll);
  }

  initAll();
})();
