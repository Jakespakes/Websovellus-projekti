export default function useShareMovieList() {

  async function shareList(listId) {

    const shareUrl =`${window.location.origin}/lists/share/${listId}`;

    try {
      if (navigator.share) {
        await navigator.share({
          title: 'Jaettu elokuvalista',
          url: shareUrl
        });

      } else {
        await navigator.clipboard.writeText(shareUrl);
        alert('Linkki kopioitu leikepöydälle');
      }

    } catch (error) {
      console.error('Listan jakaminen epäonnistui', error);
    }
  }

  return { shareList};
}