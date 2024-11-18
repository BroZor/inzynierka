const { PrismaClient } = require('@prisma/client'); 
const prisma = new PrismaClient(); 


//tutaj tylko createEvent, edit, getEventForEdit, cancelEvent

//wiecej nie dodawać
// stworzyć nowe Controllery np Opinioncontroller, ReportController, FilterController. 


const getEventForEdit = async (req, res) => {
    const { eventId } = req.params;
    const login = req.username;
    const parsedEventId = parseInt(eventId, 10);
    if (isNaN(parsedEventId)) {
        return res.status(400).json({ message: 'Invalid eventId' }); 
    }
    try {
        const foundCredentials = await prisma.credentials.findFirst({
            where: {login: login },
            select: {
                id: true ,// pobierz tylko id credentials
            }
        });
        if (!foundCredentials) {
            return res.status(401).json({ message: 'User not found.' }); 
        }
        const credentialsId = foundCredentials.id;
        const foundUser = await prisma.user.findFirst({
            where: {
                Credentials_id: credentialsId 
            },
            select: {
                id:true
            }
        });
        if(!foundUser){
            return res.status(401).json({ message: 'User not found.' }); 
        }

        const event = await prisma.event.findFirst({
            where: { 
              AND: [
                { id: parsedEventId },
                { User_id: foundUser.id }
              ]
            },
            include: {
              event_category: true,
              event_topic: true,
              event_date: true,
              event_image: true,
              city: true,
              country: true,
              state: true,
              user: true,
            }
          });
          
        if (!event) {
            return res.status(404).json({ message: 'Event not found' });
        }

        res.status(200).json(event);
    } catch (err) {
        console.error('Error fetching event:', err);
        res.status(500).json({ message: 'Server error', error: err });
    }
  };

const createEvent = async (req, res) => {
    const { eventName, description, tags, website, ticket_cost, Country_id, State_id, City_id, topics, categories, eventDates } = req.body;
    try {
      // Znalezienie użytkownika po nazwie
      const foundCredentials = await prisma.credentials.findFirst({
        where: {
            login: req.username,
        },
    });
    
    if (!foundCredentials) {
        return res.status(404).json({ message: 'Credentials not found' });
    }
    
    // Teraz użyj id z foundCredentials do wyszukania użytkownika
    const foundUser = await prisma.user.findFirst({
      where: {
          Credentials_id: foundCredentials.id, // Użyj Credentials_id
      },
  });
    
    if (!foundUser) {
        return res.status(404).json({ message: 'User not found' });
    }
    
    
    console.log("user found ",foundUser);
      //na potrzeby Postmana w trybie form-data, który wysyła tylko dane typu String
     
      const parsedCountryId = parseInt(Country_id, 10);
      const parsedStateId = parseInt(State_id, 10);
      const parsedCityId = parseInt(City_id, 10);
         //lub
  /*  
      const parsedCategories = categories ? categories.split(',').map(id => parseInt(id.trim(), 10)) : [];
      const parsedTopics = topics ? topics.split(',').map(id => parseInt(id.trim(), 10)) : [];
      const parsedEventDates = eventDates ? eventDates.split(',').map(date => new Date(date.trim())) : [];
    */  
      const parsedCategories = Array.isArray(categories) ? categories.map(id => parseInt(id, 10)) : [];
      const parsedTopics = Array.isArray(topics) ? topics.map(id => parseInt(id, 10)) : [];
      const parsedEventDates = Array.isArray(eventDates) ? eventDates.map(date => new Date(date)) : [];
      const status = "active";
      const newEvent = await prisma.event.create({
        data: {
          name: eventName,
          description,
          status: status,
          tags,
          website,
          ticket_cost,
          User_id: foundUser.id,
          Country_id:parsedCountryId,
          State_id:parsedStateId,
          City_id:parsedCityId,
        },
      });
  if (parsedCategories.length > 0) {
    const categoryPromises = parsedCategories.map(async (categoryId) => {
        return await prisma.event_category.create({
            data: {
                Event_id: newEvent.id,
                Category_id: categoryId,
            },
        });
    });
    await Promise.all(categoryPromises);
}
if (parsedTopics.length > 0) {
    const topicPromises = parsedTopics.map(async (topicId) => {
        return await prisma.event_topic.create({
            data: {
                Event_id: newEvent.id,
                Topic_id: topicId,
            },
        });
    });
    await Promise.all(topicPromises);
}
      if (parsedEventDates && parsedEventDates.length > 0) {
        const datePromises = parsedEventDates.map(async (date) => {
          const localDate = new Date(date.getTime() + Math.abs(date.getTimezoneOffset() * 60000));
          
          await prisma.event_date.create({
            data: {
              date: localDate, // Zapisywanie daty jako lokalnej
              Event_id: newEvent.id,
            },
          });
        });
        await Promise.allSettled(datePromises);
      }
  
      // Zapis przesłanych zdjęć do event_image
      if (req.files && req.files.length > 0) {
        const imagePromises = req.files.map((file) => {
            return prisma.event_image.create({
                data: {
                    image_path: `/uploads/images/${file.filename}`,
                    Event_id: newEvent.id,
                }
            });
        });
        await Promise.allSettled(imagePromises);
      }
  
      res.status(201).json({ message: 'Event created successfully', event: newEvent });
    } catch (err) {
      console.error('Error creating event:', err);
      res.status(500).json({ message: 'Server error', error: err });
    }
  };



//EDIT
const editEvent = async (req, res) => {
    const { eventName, description, status, tags, website, ticket_cost, Country_id, State_id, City_id, topics, categories, eventDates, imagesToDelete,datesToDelete } = req.body;
    const { eventId } = req.params;
    try {
        // Znalezienie użytkownika po nazwie
        const foundCredentials = await prisma.credentials.findFirst({
            where: {
                login: req.username,
            },
        });

        if (!foundCredentials) {
            return res.status(404).json({ message: 'Credentials not found' });
        }

        // Teraz użyj id z foundCredentials do wyszukania użytkownika
        const foundUser = await prisma.user.findFirst({
            where: {
                Credentials_id: foundCredentials.id, // Użyj Credentials_id
            },
        });

        if (!foundUser) {
            return res.status(404).json({ message: 'User not found' });
        }

        // Sprawdzenie, czy event istnieje
        const existingEvent = await prisma.event.findUnique({ where: { id: parseInt(eventId) } });
        if (!existingEvent) {
            return res.status(404).json({ message: 'Event not found' });
        }

        // Sprawdzenie, czy event należy do tego samego użytkownika
        if (existingEvent.User_id !== foundUser.id) {
            return res.status(403).json({ message: 'You are not authorized to edit this event' });
        }

        // Na potrzeby Postmana w trybie form-data, który wysyła tylko dane typu String
        const parsedCountryId = isNaN(parseInt(Country_id)) ? null : parseInt(Country_id);
const parsedStateId = isNaN(parseInt(State_id)) ? null : parseInt(State_id);
const parsedCityId = isNaN(parseInt(City_id)) ? null : parseInt(City_id);

       // Poprawka dla parsedCategories i parsedTopics
        const parsedCategories = Array.isArray(categories) ? categories.map(id => parseInt(id.trim(), 10)) : (typeof categories === 'string' ? categories.split(',').map(id => parseInt(id.trim(), 10)) : []);
        const parsedTopics = Array.isArray(topics) ? topics.map(id => parseInt(id.trim(), 10)) : (typeof topics === 'string' ? topics.split(',').map(id => parseInt(id.trim(), 10)) : []);
        const parsedEventDates = Array.isArray(eventDates) ? 

eventDates.map(date => {
  const parsedDate = new Date(date); // Spróbuj przekonwertować datę
  if (isNaN(parsedDate)) {
      console.error(`Invalid date value: ${date}`);
      return null; // Jeśli data jest niepoprawna, zwrócimy null
  }
  return parsedDate.toISOString(); // Konwertujemy poprawną datę na ISO
}).filter(date => date !== null) : []; // Usuwamy null (niepoprawne daty)

        // Aktualizacja podstawowych informacji o wydarzeniu
        const updatedEvent = await prisma.event.update({
            where: { id: parseInt(eventId) },
            data: {
                name: eventName,
                description,
                status,
                tags,
                website,
                ticket_cost,
                Country_id: parsedCountryId,
                State_id: parsedStateId,
                City_id: parsedCityId
            }
        });

        // Aktualizacja kategorii
        if (parsedCategories && parsedCategories.length > 0) {
            await prisma.event_category.deleteMany({ where: { Event_id: parseInt(eventId) } });

            const categoryPromises = parsedCategories.map(async (categoryId) => {
                await prisma.event_category.create({
                    data: { Event_id: parseInt(eventId), Category_id: categoryId }
                });
            });
            await Promise.allSettled(categoryPromises);
        }

        // Aktualizacja tematów
        if (parsedTopics && parsedTopics.length > 0) {
            await prisma.event_topic.deleteMany({ where: { Event_id: parseInt(eventId) } });

            const topicPromises = parsedTopics.map(async (topicId) => {
                await prisma.event_topic.create({
                    data: { Event_id: parseInt(eventId), Topic_id: topicId }
                });
            });
            await Promise.allSettled(topicPromises);
        }

        // Aktualizacja dat wydarzenia
        if (parsedEventDates && parsedEventDates.length > 0) {
            await prisma.event_date.deleteMany({ where: { Event_id: parseInt(eventId) } });

            const datePromises = parsedEventDates.map(async (date) => {
                await prisma.event_date.create({
                    data: { date: new Date(date), Event_id: parseInt(eventId) }
                });
            });
            await Promise.allSettled(datePromises);
        }

        // Usunięcie wybranych zdjęć
        if (imagesToDelete && imagesToDelete.length > 0) {
            const parsedImagesToDelete = imagesToDelete.split(',').map(id => parseInt(id, 10));
        
            const deleteImagePromises = parsedImagesToDelete.map(async (imageId) => {
                // Znajdź obraz w bazie danych na podstawie identyfikatora
                const imageRecord = await prisma.event_image.findUnique({
                    where: { id: imageId }
                });
        
                if (imageRecord) {
                    // Usuń obraz z bazy danych
                    await prisma.event_image.delete({ where: { id: imageRecord.id } });
        
                    // Usuń plik z serwera
                    const filePath = path.join(__dirname, '..', 'public', imageRecord.image_path);
                    if (fs.existsSync(filePath)) {
                        fs.unlinkSync(filePath); // Usuń plik z serwera
                        console.log(`Plik usunięty: ${filePath}`);
                    }
                }
            });
        
            await Promise.allSettled(deleteImagePromises);
            console.log("Usunięte zdjęcia:", parsedImagesToDelete);
        }

        // Dodanie nowych zdjęć
        if (req.files && req.files.length > 0) {
            const imagePromises = req.files.map((file) => {
                return prisma.event_image.create({
                    data: {
                        image_path: `/uploads/images/${file.filename}`,
                        Event_id: parseInt(eventId)
                    }
                });
            });
            await Promise.allSettled(imagePromises);
        }

        if (datesToDelete && datesToDelete.length > 0) {
            const parsedDatesToDelete = datesToDelete.split(',').map(id => parseInt(id, 10));
            const deleteResults = [];
        
            for (const dateId of parsedDatesToDelete) {
                try {
                    // Sprawdzenie, czy encja `event_date` istnieje i należy do podanego `eventId`
                    const dateRecord = await prisma.event_date.findFirst({
                        where: {
                            id: dateId,
                            Event_id: parseInt(eventId)
                        }
                    });
        
                    if (!dateRecord) {
                        console.log(`Event date of id ${dateId} doesn't belong to Event of id ${eventId}`);
                        deleteResults.push({ id: dateId, status: 'not_found_or_not_associated' });
                        continue;
                    }
        
                    console.log(`Przetwarzanie event_date o id: ${dateId} powiązanego z eventId: ${eventId}`);
        
                    // Sprawdzenie, czy są użytkownicy zapisani ze statusem "Attending" lub "Interested"
                    const restrictedEvents = await prisma.saved_event.findMany({
                        where: {
                            Event_Dates_id: dateId,
                            OR: [
                                { status: 'Attending' },
                                { status: 'Interested' }
                            ]
                        }
                    });
        
                    if (restrictedEvents.length > 0) {
                        console.log(`Nie można usunąć event_date o id ${dateId}, ponieważ użytkownicy są zapisani.`);
                        deleteResults.push({
                            id: dateId,
                            status: 'not_deleted',
                            reason: 'Users registered with status "Attending" or "Interested".'
                        });
                        continue;
                    }
        
                    // Usuń `saved_event`, które mają status inny niż "Attending" lub "Interested"
                    const removableEvents = await prisma.saved_event.findMany({
                        where: {
                            Event_Dates_id: dateId,
                            NOT: {
                                OR: [
                                    { status: 'Attending' },
                                    { status: 'Interested' }
                                ]
                            }
                        }
                    });
        
                    if (removableEvents.length > 0) {
                        await Promise.all(removableEvents.map(async (event) => {
                            await prisma.saved_event.delete({ where: { id: event.id } });
                        }));
                        console.log(`Usunięto powiązane saved_event dla event_date o id: ${dateId}`);
                    }
        
                    // Usuń `event_date`
                    await prisma.event_date.delete({ where: { id: dateId } });
                    console.log(`Usunięto event_date o id: ${dateId}`);
                    deleteResults.push({ id: dateId, status: 'deleted' });
        
                } catch (error) {
                    console.error(`Error deleting event_date o id ${dateId}:`, error);
                    deleteResults.push({
                        id: dateId,
                        status: 'error',
                        reason: 'Server error occurred while deleting the date.'
                    });
                }
            }
        
            // Przetworzanie wyników
            const failedDeletions = deleteResults.filter(result => result.status !== 'deleted');
            const successfulDeletions = deleteResults.filter(result => result.status === 'deleted');
        
            // Przygotowanie odpowiedzi
            if (failedDeletions.length > 0) {
                return res.status(400).json({
                    message: 'Some dates could not be deleted.',
                    details: failedDeletions,
                    success: successfulDeletions.length > 0
                });
            }
        }

        res.status(200).json({ message: 'Event updated successfully', event: updatedEvent });
    } catch (err) {
        console.error('Error updating event:', err);
        res.status(500).json({ message: 'Server error', error: err });
    }
};

const cancelEvent = async (req, res) => {
    const { eventId } = req.params; // Pobieramy ID wydarzenia z parametrów URL
    try {
        const foundCredentials = await prisma.credentials.findFirst({
            where: {
                login: req.username,
            },
        });
        
        if (!foundCredentials) {
            return res.status(404).json({ message: 'Credentials not found' });
        }
        
        // Teraz użyj id z foundCredentials do wyszukania użytkownika
        const foundUser = await prisma.user.findFirst({
          where: {
              Credentials_id: foundCredentials.id, // Użyj Credentials_id
          },
      });
        
        if (!foundUser) {
            return res.status(404).json({ message: 'User not found' });
        }
        const userId = foundUser.id
        // 1. Sprawdzenie, czy użytkownik jest właścicielem wydarzenia
        const event = await prisma.event.findUnique({
            where: { id: parseInt(eventId) },
        });

        if (!event) {
            return res.status(404).json({ message: 'Event not found' });
        }

        if (event.User_id !== userId) {
            return res.status(403).json({ message: 'You are not authorized to cancel this event' });
        }

        // 2. Aktualizacja statusu wydarzenia na "Cancelled"
        const updatedEvent = await prisma.event.update({
            where: { id: parseInt(eventId) },
            data: { status: 'CANCELLED' }
        });

        console.log(`Event with ID ${eventId} has been cancelled by user with ID ${userId}`);

        

        return res.status(200).json({ message: 'Event successfully cancelled', event: updatedEvent });

    } catch (error) {
        console.error('Error cancelling event:', error);
        return res.status(500).json({ message: 'Server error', error });
    }
};


module.exports = { createEvent, editEvent,getEventForEdit,cancelEvent };