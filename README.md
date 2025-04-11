# JRT: Galactic Rebellion***


JRT: Galactic Rebellion is a modern reinterpretation of the 1979 classic “Asteroids” and the various games related to the Star Wars theme (Star Wars Arcade (1993), Star Wars Trilogy Arcade (1998), Star Wars (Atari, 1983)), including the saga itself. We've kept the essence of the original game - piloting a spaceship destroying asteroids - but expanded the concept to a 3D environment and introduced new mechanics and tools inspired by the Star Wars universe. In addition, the player faces not only asteroids, but also enemy ships with the aim of establishing peace in the galaxy.

 Similar games to the game we are going to implement, and a brief description of them:

+ **Asteroids (1979)**: The Atari classic where the player controls a ship in an asteroid field, shooting to destroy obstacles and survive as long as possible.  
<img src="https://github.com/user-attachments/assets/b4634033-615b-45d9-ba6d-adb5a56a3fce" width="300"/><br><br>

+ **Star Wars Arcade (1993)**: Arcade game developed by SEGA, using 3D polygonal graphics. The player pilots an X-Wing in intense space battles against imperial ships and destroys the Death Star. It is known for its fast pace and immersive space combat experience.  
<img src="https://github.com/user-attachments/assets/1b32b2a4-f317-418f-a172-7cd9eb652e93" width="300"/><br><br>

+ **Star Wars Trilogy Arcade (1998)**: An arcade from SEGA that adapts iconic moments from the original Star Wars trilogy. It includes space combat sequences, lightsaber duels and ground battles, offering a varied and visually impressive experience for the time.  
<img src="https://github.com/user-attachments/assets/1732badc-a849-4abd-ae73-c0c447d687e3" width="300"/><br><br>

+ **Star Wars (Atari, 1983)**: An arcade game based on “Star Wars: Episode IV”, where the player pilots an X-Wing and faces off against TIE fighters and the Death Star, using 3D vector graphics. It is one of the first examples of space combat in three dimensions.  
<img src="https://github.com/user-attachments/assets/c4233e33-06fe-47b5-b24e-7e672435bd4c" width="300"/><br><br>

+ **Galaxy Forces II (1988)**: An independent game that recreates classic spaceship gameplay with realistic gravity physics. The player controls a ship in dangerous environments, completing missions such as rescuing survivors and destroying enemy bases, combining arcade action with precision control.  
<img src="https://github.com/user-attachments/assets/b5895e2e-0a6f-464c-a746-7db80695c0df" width="300"/><br><br><br>



**Our game proposal, base, and possible improvements:**

+ As far as our proposal is concerned, it is based on recreating Asteroids, but this time in a fully three-dimensional environment, in which the player will be able to move freely in all directions of space and will control a spaceship on a combat mission, facing enemy ships in three-dimensional scenarios generated with the three.js library.The main objective will be to destroy enemies, avoid space hazards and restore peace to the galaxy.
+ Thus, the game will have a simple but engaging gameplay, with a focus on fast and visually appealing action. It will be developed to run in a browser with WebGL support, meeting all the technical requirements defined in the practical work protocol.

+ The construction of the project will integrate several essential concepts of Computer Graphics in WebGL:

+ ***Construction of 3D objects***:
  Creating simple models such as the player's ship, enemies and space obstacles.
Applying textures and materials to make objects more realistic or stylized in an “arcade” style.

+ ***Camera configuration***:
  Implementation of a third-person camera that follows the player's ship.
  Possibility of switching to an orthographic camera for an alternative perspective.

+ ***Light configuration***:
  Use of different types of lights (DirectionalLight to simulate stars, PointLight for explosions and AmbientLight for the environment).
  
+ ***Interaction with the Scene***:
  Full control of the ship with keyboard (movement) and mouse (aim/fire).
  Visual and audio feedback in interactions (e.g. explosions when hitting enemies).
  
+ ***Animations***:
  Simple animations for shots, moving enemies and explosions.
  Enemy entry animation and movement loop to simulate constant action.

+ In short, through the implementation of this project, we intend to demonstrate the practical application of the various concepts of Computer Graphics in WebGL, namely modeling, texturing, cameras, lighting, interaction and 3D animation. Thus, our aim is to create a fun, playable and technically sound experience that meets all the requirements and educational objectives set.

