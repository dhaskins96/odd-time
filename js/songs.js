// Real recordings per meter. Each meter claim is confirmed by two sources; Spotify ids from the Spotify catalog.
// grouping: null when no source says how the bar is grouped. bpm: Spotify's estimate (may count a different unit).
// Empty list = no song found that two sources agree on and that Spotify could return.
const S = (title, artist, spotifyId, grouping, bpm, scope, extra, sources) => ({ title, artist, spotifyId, grouping, bpm, scope, ...extra, sources });

export const SONGS = {
  '4-4': [
    S('Total Praise', 'Richard Smallwood with Vision', '3eGrTHQnpSE0LRrNrMxMRr', '2+2', 96, 'whole', { note: 'A slow gospel 4. Count it in halves under the choir.' },
      ['https://www.praisecharts.com/songs/details/5961/total-praise-sheet-music/lead-sheet', 'https://www.praisecharts.com/songs/details/87262/total-praise-choral-anthem-satb-sheet-music/harp']),
  ],
  '5-4': [
    S('Take Five', 'The Dave Brubeck Quartet', '1YQWosTIljIvxAgHWTp7KP', '3+2', 171, 'whole', { note: 'The piano vamp is the 3 + 2: long, short.' },
      ['https://en.wikipedia.org/wiki/Take_Five', 'https://www.npr.org/2008/09/26/94723908/playing-five-beats-to-the-measure']),
  ],
  '6-4': [],
  '7-4': [
    S('Money', 'Pink Floyd', '0vFOzaXqZHahrZp6enQwQb', null, 129, 'section', { start: '0:00', note: 'The riff and verses are in 7; the guitar solo switches to 4/4.' },
      ['https://en.wikipedia.org/wiki/Money_(Pink_Floyd_song)', 'https://musescore.com/news/features/pink-floyds-money-time-signature-why-the-riff-is-written-in-7-4/']),
    S('Solsbury Hill', 'Peter Gabriel', '1CM1wOqD2AIjt2MWd31LV2', null, 102, 'whole', { note: 'Mostly 7; the last two bars of each chorus are in 4.' },
      ['https://en.wikipedia.org/wiki/Solsbury_Hill_(song)', 'https://sixsongs.blogspot.com/2008/11/tricky-beats-solsbury-hill.html']),
    S('Unsquare Dance', 'The Dave Brubeck Quartet', '2VUo8O3ymKRYNgj97ZG2kM', null, 118, 'whole', { note: 'Follow the hand claps.' },
      ['https://en.wikipedia.org/wiki/Unsquare_Dance', 'https://www.davebrubeck.com/unsquare-dance']),
  ],
  '8-4': [],
  '9-4': [],
  '10-4': [
    S('Everything In Its Right Place', 'Radiohead', '2kRFrWaLWiKq48YYVdGcm8', null, 124, 'whole', { note: 'Usually counted in 10; some hear it as two bars of 5.' },
      ['https://www.mentalfloss.com/article/19184/6-songs-are-hard-dance-and-1-isnt', 'https://mixdownmag.com.au/features/13-iconic-tracks-played-in-crazy-time-signatures/']),
  ],
  '11-4': [],
  '12-4': [],
  '13-4': [
    S('Turn It On Again', 'Genesis', '5KXTDunEgNVBnuSBDzsm6x', null, 128, 'section', { start: '0:00', note: 'A bar of 6 then a bar of 7, over and over: 13 beats.' },
      ['https://en.wikipedia.org/wiki/Turn_It_On_Again', 'https://www.songfacts.com/facts/genesis/turn-it-on-again']),
  ],
  '14-4': [],
  '15-4': [],
  '5-8': [],
  '6-8': [
    S('Nothing Else Matters', 'Metallica', '2CtemffYhT0DJWcT1XW047', '3+3', 142, 'whole', { note: 'Two groups of three under the guitar picking.' },
      ['https://www.musicnotes.com/sheetmusic/six-string-fingerpicking/nothing-else-matters/MN0297980', 'https://www.guitarlobby.com/songs-in-6-8-time-signature']),
  ],
  '7-8': [
    S('Waltz In 7/8', 'Yanni', '09fWfS2LK2TMQjnz0wG7RG', null, 162, 'whole', { note: 'A keyboard player’s 7/8: the title says it.' },
      ['https://en.wikipedia.org/wiki/List_of_musical_works_in_unusual_time_signatures', 'https://www.musicnotes.com/artists/yanni?page=3']),
  ],
  '9-8': [
    S('Blue Rondo à la Turk', 'The Dave Brubeck Quartet', '7CrNF9zL7tIQ2269DVxzST', '2+2+2+3', 133, 'section', { start: '0:00', note: 'Three bars of 2+2+2+3, then one of 3+3+3. The solos switch to a 4/4 blues.' },
      ['https://en.wikipedia.org/wiki/Blue_Rondo_%C3%A0_la_Turk', 'https://www.davebrubeck.com/blue-rondo-a-la-turk']),
  ],
  '10-8': [],
  '11-8': [],
  '12-8': [
    S('The Way You Make Me Feel', 'Michael Jackson', '0sKlV58cODrjxGFOyf9IXY', '3+3+3+3', 114, 'whole', { note: 'A shuffle: four groups of three.' },
      ['https://www.izotope.com/en/learn/time-signatures-explained-part-3-writing-songs-in-12-8', 'https://rebelmusicteacher.squarespace.com/blog/2016/7/22/symmetrical-compound-meter-in-michael-jacksons-the-way-you-make-me-feel']),
  ],
  '13-8': [
    S('Golden Brown', 'The Stranglers', '5GpfyJrKHJI36jDKtQiyGN', null, 187, 'section', { start: '0:00', note: 'The harpsichord riff: three bars of 3, then one of 4.' },
      ['https://rebelmusicteacher.squarespace.com/blog/2016/6/14/asymmetrical-compound-meter-in-the-stranglers-golden-brown', 'https://mixdownmag.com.au/features/13-iconic-tracks-played-in-crazy-time-signatures/']),
  ],
  '14-8': [],
  '15-8': [],
};
