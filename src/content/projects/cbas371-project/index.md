---
title: 'WPA2 Security Investigation'
category: security
status: completed
featured: 1
date: 2026-12-06
reflectionTeaser: 'A real project for a course final. Investigates WPA2 handshakes and passphrase cracking.'
tags: [hashcat, aircrack-ng, wireless security]
cover: ./assets/cover.svg
coverAlt: 'Diagram of the WPA2 four-way handshake between an access point and a client, with the captured second message highlighted'
links:
  - label: write-up
    url: '#'
---

![Diagram of the WPA2 four-way handshake between an access point and a client, with the captured second message highlighted](./assets/cover.svg)

## Overview

For this project I chose to experiment with wireless security and penetration test a real wifi network. My goal was to learn more about the WPA and WPA2 4 way handshake and attempt to crack a real WPA2 network. I wanted to look into this project because I was very interested in how WPA2 verifies the Pre Shared Key without ever directly transmitting it. Also, I wanted to explore hybrid password cracking attacks with hashcat. As a result, this project helped me understand the WPA2 4 way handshake and gave me more in depth knowledge on hybrid brute force attacks with hashcat.

Wireless security is incredibly important. You don't want an attacker inside your network. From inside a network, an attacker can discover openings for potential movement and privilege escalation. Also, they can learn more about the individual systems inside the corporate network enabling many other types of attacks. Through this project, I will explore wireless security through capturing WPA2 four way handshake packets using the Aircrack-ng suite. I also hope to demonstrate why it is crucial to have a highly complex wifi passphrase.

**[Skip to lab](#capturing-the-handshake)**

**Quick Note:** I had full permission to test this network.

## WPA2 Handshake (WPA2-personal)

Before we get into the process I took to get in to this network, I want to outline the fundamental process this attack exploits. The WPA and WPA2 4 way handshake is the process used for verifying the passphrase and agreeing on shared encryption keys without ever transmitting the keys directly.

To start the process off, we need to understand what a Pairwise Master Key (PMK) is. At it's core, the PMK is made up of the passphrase hashed and salted with the SSID (the network's name). So the AP and the device trying to connect both know the PMK (assuming the client has the correct passphrase).

The first step of the 4 way handshake begins with the AP sending out a random number that's 256 bits in length. This random number is called the ANonce. Some additional information is also sent in the first step of the handshake, however that is outside the scope of this project.

Once the client receives the ANonce, the client then moves on to the next step of the handshake. First, the client generates its own 256-bit nonce (number used once) called the SNonce. Once the SNonce is generated, the client can generate the Pairwise Transient Key (PTK). This key is derived from 5 main values including the following:

- PMK (this includes the passphrase and the SSID)
- ANonce
- SNonce
- AP MAC address
- Client MAC address

Now that the PTK is generated, there are a couple more values we need to calculate before sending a response back to the AP. First, the client creates the Key Confirmation Key (KCK) from the first 128 bits of the PTK. Then the Message Integrity Code (MIC) is generated. It's calculated from the KCK by using HMAC-SHA1 truncated to 128 bits. Once the MIC is calculated, then the MIC along with the SNonce is sent over from the client to the AP.

The verification happens when the AP receives the MIC and SNonce from the client. The AP generates the PTK separately from the client using the SNonce. Keep in mind, the PMK was never transmitted. Therefore, in order for both the MIC that the client generated and the AP MIC to match, the client has to have the correct PMK. So, the verification happens when the AP receives the client MIC. If they match, the AP knows that the client has the correct passphrase.

The attack is made possible by the MIC. When you are sniffing the packets from the 4 way handshake, we can see the MIC transmitted in the frame. You can also gather all the information you need to calculate the MIC during the transmission except for the passphrase. You can find the AP mac through the wifi BSSID. Then you can find both the ANonce and SNonce through the first and second frames of the 4 way handshake. This is why it is necessary for you to capture the 4 way handshake. From there, you have all the information you need to calculate your own MIC except the passphrase.

## Capturing the Handshake

The first step is to put a wifi interface into monitor mode. You can do this using airmon-ng from the Aircrack-ng suite, however I ran into errors because airmon-ng saw the NetworkManager process open. I had this open because I had a different wifi interface (wlan0) connected to the wifi and I didn't want the connection to close. Here is a screenshot of the commands I ran to manually configure wlan1 into monitor mode:

![A picture of the bash commands ran to set wlan1 to monitor mode](./assets/monitor-mode.png "Setting wlan1 to monitor mode.")

After I put the interface into monitor mode, I needed to get the target network's information including the channel, BSSID (AP MAC) and it's ESSID (network name). The network channel is very important because the network interface needs to monitor a specific channel to effectively and reliably capture the handshake packets. To get this information, I used a tool called airodump-ng which is part of the Aircrack-ng suite. Airodump-ng will scan for nearby networks and display it's information. Below is a picture using airodump to find the target network:

![A picture of the bash command to dump local wireless networks](./assets/airdump-channel.png "Finding target network's channel.")

Using airodump-ng, I found the channel, BSSID, and the ESSID of the target network. Then, I used airodump-ng again to monitor for 4 way handshake frames from target network and save them to a .cap file. During this step there are two options. I could have waited for a device to reconnect to the network. Then I could capture the frames when the device reauthenticated. However there is a faster way that forces reauthentication. Using a deauthentication method allowed me to deauthenticate the devices on the target network. I used aireplay-ng to target all MACs connected to the AP and send a deauthentication attack to them. This caused them to be forced to reauthenticate to the network.

![A picture of the bash command to deauthenticate devices connected to the AP](./assets/airplay-deauth.png "Using aireplay-ng to deauthenticate devices connected to the AP.")

Here is the photo of me capturing the packets when the devices try to reauthenticate to the AP. I could see the MAC addresses of the devices as they tried to reconnect to the network. Naturally, I took note of all the Organizationally Unique Identifiers (OUI) and saved them to a notepad. Because of this, I was able to get a basic idea of the types of devices connected to the network without being connected to the wireless network at all. Here are some of the devices that were on the network:

- "Thinkcar Tech" Likely an automotive tool of some sorts
- An HP Device
- An EPSON printer
- Smart thermostat
- Potential desktop computers

Here is a picture of airodump-ng capturing the devices trying to re-authenticate and saving it to a .cap file:

![A picture of the bash command to dump local wireless networks](./assets/handshake-capture.png "Using airodump-ng to monitor for 4 way handshake frames.")

## Hashcat

Once the handshake packets were captured, I did the rest of the attack offline. The rest of the attack essentially uses a brute force technique to find the passphrase. Because I can get all the values to generate a MIC like the ANonce, SNonce, BSSID, ESSID, through the 4 way handshake frames that I captured, the only value we don’t have to calculate the MIC is the passphrase. The MIC and everything else needed to calculate the MIC is transmitted directly. Because of this, a brute force is required to find the passphrase. Because we can do it offline, all of the steps requiring hashcat were performed on a different machine.

The way the brute force works is simple. I need to generate my own MIC by trying thousands of different passphrases until we generate a MIC that matches the MIC that was transmitted during the handshake that I captured. To do this, I first used a tool called "hcxpcapngtool" \[1\]. This tool converts the .cap file into a file that is usable with hashcat. After that, I used hashcat to brute force the passphrase.

![A picture of a terminal using hcxpcapngtool](./assets/hcxpcapngtool.png "Using hcxpcapngtool to convert the .cap file into something readable by hashcat.")

The following command is the command I used to brute force the passphrase. Using -m 22000 sets the mode to WPA and WPA2. However there is a critical flaw I will get to in the challenges and insights section of this report \[2, 3\].

```
$ sudo hashcat -o output.txt -m 22000 REDACTED.hc22000 -a 12 ?w?q?d?d?d?a words_alpha.dict words_alpha.dict
```

![A picture of the hatshcat brute force running](./assets/hashcat-session.png "Using hashcat to brute force the wifi passphrase.")

## Challenges and Insights

Throughout this hands-on project, I have learned a lot about wireless networks. I learned that you don't have to be connected to a wireless network to deauthenticate and discover devices.

One thing I could have done better is I could have done more investigation on brute force dictionary attacks. After running this attack, I realized that I could have optimized the brute force in a lot of ways. The command I ran used a dictionary that contained every word in the English dictionary. In hindsight, this was a very inefficient way to brute force the password and resulted in the crack taking hundreds of years if I let it continue. If I was smarter about the method I used to brute force the password, I could have likely cracked it in a much shorter amount of time. The biggest improvement I could have made would be to use more efficient dictionaries for the brute force attack. However, because of time constraints, I was unable to finish the rest of the crack and improve the techniques I used.

Moreover, I think dictionary attacks allow for very efficient brute force attacks. Especially when brute force attacks are carried out offline. I was really surprised at the amount of documentation hashcat had on dictionary attacks. This project really outlined how important it is to have a generated and/or a very complex password. Dictionary attacks are only effective if you make passwords like a typical person (using real words and number combinations). You can perform basic analysis and do research to get a better idea of what a wifi password might look like for an organization. From there, you could crack a password much more quickly. However, if your network password is a bunch of random characters, the time it would take to crack the password would increase drastically.

## Professional Connection

Wireless networking interests me a lot. I enjoy learning and going in-depth about networking concepts. Transport protocols and the way sessions are established are definitely some of the areas I am most interested in. In addition, I enjoy learning ways to exploit the technologies we use everyday. Every new exploit gives me a better understanding of the technology. 

Aside from that, I want to pursue penetration testing knowledge for a future job. Therefore, learning different ways networks can be exploited, breached, and explored helps me get closer to my professional goal.

## Reflection

Overall this hands-on experience went well. I successfully learned more about the 4 way handshake process that WPA and WPA2 use to authenticate devices without transmitting the key. I also showed how crucial it is that organizations use complex wifi passwords to protect their wifi networks from brute force attacks. In the future, I hope WPA3 becomes more common to prevent attacks like this and more organizations use complex passphrases for their internal networks.

In the future, I want to tackle several other projects relating to this one. I want to gain better knowledge at developing better brute force techniques. I also want to learn how to more effectively use dictionaries like the rockyou.txt dictionary for brute forcing. In addition to brute forcing, I want to do a project on WPA2 honeypots because that is another way to retrieve wireless network credentials. 

Thanks for reading!

## Resources

\[1\] Mike, “hcxtools,” GitHub. Accessed: Dec. 04, 2026. \[Online\]. Available: https://github.com/ZerBea/hcxtools

\[2\] Hashcat, “Hybrid_Attack \[Hashcat Wiki\],” hashcat.net. Accessed: Dec. 04, 2026. \[Online\]. Available: https://hashcat.net/wiki/doku.php?id=hybrid_attack

\[3\] Hashcat, “Dictionary_Attack \[Hashcat Wiki\],” hashcat.net. Accessed: Dec. 04, 2026. \[Online\]. Available: https://hashcat.net/wiki/doku.php?id=dictionary_attack

\[4\] Armourinfosec, “WPA and WPA2 Cracking,” Wireless-Security-and-WiFi-Penetration-Testing. Accessed: Dec. 02, 2026. \[Online\]. Available: https://github.com/armourinfosec/Wireless-Security-and-WiFi-Penetration-Testing/blob/main/WPA-WPA2-Cracking/WPA-and-WPA2-Cracking.md
