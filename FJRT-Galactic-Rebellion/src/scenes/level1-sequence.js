import { startCrawl } from './level1-crawl.js';
import { startStorySequence } from './storySequence.js';
import { startLevel1Game } from './level1.js';

export function startLevel1Sequence(container, listener) {
    console.log('Iniciando sequência do Level 1');

    startCrawl(container, listener, () => {
        console.log('Crawl terminado. Mostrando sequência de imagens...');
        
        startStorySequence(container, 1, () => {
            console.log('Sequência de imagens terminada. Iniciando Level 1 jogável...');
            startLevel1Game(container, listener);
        });
    });
}
