---
title: 'WPA2 Security Investigation'
category: security
status: in-progress
date: 2026-05-12
reflectionTeaser: 'A real project for a CBAS final.'
tags: [hashcat, aircrack]
cover: ./assets/cover.svg
coverAlt: 'Diagram of a firewall connecting four network segments'
links:
  - label: write-up
    url: '#'
---

## Overview

For this project I chose to experiment with wireless security and penetration test a real wifi network. My goal was to learn more about the WPA and WPA2 4 way handshake and attempt to crack a real WPA2 network. I wanted to look into this project because I was very interested in how WPA2 verifies the Pre Shared Key without ever directly transmitting it. Also, I wanted to explore hybrid password cracking attacks with hashcat. As a result, this project helped me understand the WPA2 4 way handshake and gave me more in depth knowledge on hybrid attacks with hashmap.

Wireless security is increadibly important. You don't want an attacker inside your network. From inside a network, an attacker can discover openings for a potential movment and privilage escilation. Also they can learn more about the individual systems inside the corporate network enabling many other types of attacks. Through this project, I will explore wireless security through capturing WPA2 four way handshake packets. I also hope to demonstrate why it is crucial to have a highly complex wifi passphrase.

**[Skip to lab](http://localhost:4321/projects/cbas371-project/#mic-retrival)**

**Quick Note:** I had full permission to test this network.

## WPA2 Handshake

Before we get into the process I took to get in to this network, I want to outline the fundamental process this attack exploits. The WPA and WPA2 4 way handshake is the process used for verifying the passphrase and agreeing on shared encryption keys without transmitting the keys directly.

To start the process off, we need to understand what a Pairwise Master Key (PMK) is. At it's core, the PMK is made up of the passphrase hashed and salted with SSID (the network's name). So the AP and the device trying to connect both know the PMK (assuming they know the passphrase).

The first step of the 4 way handshake begins with the AP sending out a random number that's 256 bits in length. The random number is called ANonce. Some additional information is also sent in the first step of the handshake however that is outside the scope of this project.

Once the client recieves the ANonce, the client then moves on to the next step of the handshake. First, the client generates its own 256-bit nonce called the SNonce. Once the SNonce is generated, the client can generate the Pairwise Transient Key (PTK). This key is derrived from 5 main values including:

- PMK
- ANonce
- SNonce
- AP MAC address
- Client MAC address

Now that the PTK is generated, there are a couple more values we need to calculate before sending a response back to the AP. First, the client creates the Key Confirmation Key (KCK) from the first 128 bits of the PTK. Then the Message Integrity Code (MIC) is what eventually get's sent over to the AP for the second step of the handshake. It's calculated by using HMAC-SHA1 truncated to 128 bits. Then the MIC along with the SNonce is sent over to the AP.

The verification happens when the AP recieves the MIC and SNonce from the client. The AP generates the the rest of the PTK and then calculates the same MIC using all the data. Keep in mind, the PMK was never transmitted so in order for both the client MIC and the AP MIC to match, the client has to have the correct PMK and therefore they must also have the right passphrase.

The attack is made possible by the MIC. When you are sniffing the packets from the 4 way handshake, we can see the MIC in plain text, and you can gather all the information you need to calculate the MIC except for the passphrase. You can find the AP mac through the wifi BSSID. Then you can find both the ANonce and SNonce through the first and second frames of the 4 way handshake. This is why it is necessary for you to capture the 4 way handshake. From there, you have all the information you need to calculate your own MIC except the passphrase.

## Capturing the Handshake

The first step is to put a wifi interface into monitor mode. You can do this using airmon-ng, however I ran into errors because airmon-ng saw the NetworkManager process open. I had this open because I had a different wifi interface (wlan0) connected to the wifi and I didn't want the connection to close. Here is a screenshot of the commands I ran to put the interface (wlan1) into monitor mode:

![A picture of the bash commands ran to set wlan1 to monitor mode](./assets/monitor-mode.png "Setting wlan1 to monitor mode.")

After I put the interface into monitor mode, I needed to get the target network's information including the channel, BSSID (AP MAC) and it's ESSID (network name). The network channel is very important because the network interface needs to monitor a specific channel to effectively capture the handshake packets. To get this information, I used a tool called airdump-ng which is part of the Aircrack suit. `airdump-ng <interface>` will scan for nearby networks and display it's information. Below is a a picture using airdump to find the target network:

![A picture of the bash command to dump local wireless networks](./assets/airdump-channel.png "Finding target network's channel.")

Using this command, I found the channel, BSSID, and the ESSID. Then, I used airdump-ng again to monitor for 4 way handshake frames from target network and save them to a .cap file. During this step there are two options. I could have waited for a device to reconnect to the network. However there is a faster way using a deauthentication method. To deauthenticate the devices on the target network, I used airplay-ng to target all MACs connected to the AP.

![A picture of the bash command to deauthenticate devices connected to the AP](./assets/airplay-deauth.png "Using airplay-ng to deauthenticate devices connected to the AP.")

Here is the photo of me capturing the packets when the devices try to reauthenticate to the AP. I could see the MAC addresses of the devices as they tried to reconnect to the network. Naturally, I took note of all the Organizationally Unique Identifiers (OUI) and saved them to a notepad. Because of this, I was able to perform a basic idea of the types of devices connected without being connected to the wireless network. Here are some of the devices that were on the network:

- "Thinkcar Tech" Likely an automotive tool of some sorts
- An HP Device
- An EPSON printer
- Smart thermostat
- Potential desktop computers

Here is a picture of airdump-ng capturing the devices trying to re-authenticate and saving it to a .cap file:

![A picture of the bash command to dump local wireless networks](./assets/handshake-capture.png "Using airdump-ng to monitor for 4 way handshake frames.")

## Hashcat

Once the handshake packets were captured, I did the rest of the attack offline. The rest of the attack essentially uses a brute force technique to find the passphrase. Because I can get all the values to generate a MIC like the ANonce, SNonce, BSSID, ESSID, through the 4 way handshake frames that I captured, the only value we need left to capture the MIC is the passphrase. The MIC along with everything else needed to calculate the MIC is transmitted directly. Because of this, a brute force is required. Because of this, all of the steps requiring hashcat were performed on a different machine.

The way the brute force works is simple. We need to generate a MIC by trying thousands of different passphrases until we generate a MIC that matches the MIC that was transmitted during the handshake. To do this, I first used a tool called "hcxpcapngtool." This tool converts the .cap file into a file that is usable with hashcat. After that, I used hashcat to brute force the passphrase.


![A picture of a terminal using hcxpcapngtool](./assets/hcxpcapngtool.png "Using hcxpcapngtool to convert the .cap file into something readable by hashcat.")

The following command is the command I used to brute force the passphrase. Using -m 22000 sets the mode to WPA and WPA2. However there is a critical flaw I will get to in the challenges and insights section of this report.

```
$ sudo hashcat -o output.txt -m 22000 REDACTED.hc22000 -a 12 ?w?q?d?d?d?a words_alpha.dict words_alpha.dict
```

![A picture of the hatshcat brute force running](./assets/hashcat-session.png "Using hashcat to brute force the wifi passphrase.")

## Challenges and Insights

Throughout this hands-on project, I have learned a lot about wireless networks. I learned that you don't have to be connected to a wireless network to deauthenticate and discover devices on a wireless network.

One thing I could have done better is I could have done more investigation on brute force dictionary attacks. After running this attack, I realized that I could have optimized the brute force in a lot of ways. The command I ran used a dictionary that contained every word in the english dictionary. In hindsight, this was a very inefficient way to brute force the password and resulted in the crack taking hundreds of years. If I was smarter about the method I used to brute force the password, I could have likely cracked it in a much shorter amount of time. However, because of time constraints, I was unable to finish the rest of the crack.

Moreover, I think dictionary attacks allow for high speed brute force attacks. Especially when brute force attacks are carried out offline. This project really outlined how important it is to have a generated and/or a very complex password. Dictionary attacks are only effective if you make passwords like a typical person. You can perform basic analysis and do research to get a better idea of what a wifi password might look like. From there, you could crack a password much more quickly. However, if your network password is a bunch of random characters, the time it would take to crack the password would increase drastically.

## Professional Connection

Wireless networking interests me a lot. I enoy learning and going in-depth about networking concepts. Transport protocols and the way sessions are established are deffinitly some of the areas I am most interested in. In addition, I enjoy learning ways to exploit the technologies we use everyday. Every new exploit gives me a better understanding of the technology.Aside from that, I want to persue penetration testing knowledge for a future job. Therefore, learning different ways networks can be exploited and triaged helps me get closer to my goal.

## Reflection

Overall this hands-on experience went well. I succesffully learned more about the 4 way handshake process that WPA and WPA2 uses to authenticate devices without transmitting the key.
