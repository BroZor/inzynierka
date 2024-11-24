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
      const parsedEventDates = Array.isArray(eventDates) 
  ? eventDates.map(date => new Date(date)) 
  : eventDates ? [new Date(eventDates)] : []; 
    console.log("Parsed dates",parsedEventDates);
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

        // dodanie dat
        if (parsedEventDates && parsedEventDates.length > 0) {
          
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

const updateInterested = async (req,res) => {
    try{
        console.log(req.body);
        const statusNew = req.body.statusNew;
        const statusPrev = req.body.statusPrev;
        const eventDate = req.body.eventDate;
        const eventId = req.body.eventId;
        const credentials = await prisma.credentials.findFirstOrThrow({where: {login: req.username}, select: {id: true}});
        const userlogin = await prisma.user.findFirstOrThrow({where: {Credentials_id: credentials.id}, select: {id: true}});
        const eventDateId = await prisma.event_date.findFirstOrThrow({
        where:{Event_id:eventId,date: eventDate },select:{id:true}})
        const attendance = await prisma.saved_event.findMany({
        where:{User_id: userlogin.id,Event_Dates_id: eventDateId.id,status: {in:["Interested","Not Interested"]}}})
        if(attendance[0]){
        attendance.forEach(async (att)=>{
            if(att.status == statusPrev){
            const upsert = await prisma.saved_event.update({
                where:{ id: att.id, User_id: userlogin.id,status: statusPrev},data:{status: statusNew}}) }
            })
        }else{
        const insert = await prisma.saved_event.create({
            data:{status: statusNew, User_id: userlogin.id,Event_Dates_id: eventDateId.id}
        })
        }
        res.send(attendance);
    }catch(error){
        res.status(500).json({message: error.message});
    }
};

const updateAttending = async (req,res) => {
    try{
        const statusNew = req.body.statusNew;
        const statusPrev = req.body.statusPrev;
        const eventDate = req.body.eventDate;
        const eventId = req.body.eventId;
        const credentials = await prisma.credentials.findFirstOrThrow({where: {login: req.username}, select: {id: true}});
        const userlogin = await prisma.user.findFirstOrThrow({where: {Credentials_id: credentials.id}, select: {id: true}});
        const eventDateId = await prisma.event_date.findFirstOrThrow({
        where:{Event_id:eventId, date: eventDate},select:{ id:true}})
        const attendance = await prisma.saved_event.findMany({
        where:{ User_id: userlogin.id,Event_Dates_id: eventDateId.id,status: {in: ["Attending","Not Attending"]}} })
        if(attendance[0]){
        attendance.forEach(async (att)=>{
            if(att.status == statusPrev){
            const upsert = await prisma.saved_event.update({
                where:{id: att.id,User_id: userlogin.id,status: statusPrev}, data:{status: statusNew }})  }
        })
        }else{
        const insert = await prisma.saved_event.create({
            data:{status: statusNew,User_id: userlogin.id,Event_Dates_id: eventDateId.id}
        })
        }
        res.send(attendance);
    }catch(error){
        res.status(500).json({message: error.message});
    }
};

const getPromotions = async (req, res) => {
  try{
     const user_id = await prisma.credentials.findFirstOrThrow({where: {login: req.username},select:{id:true}});
     const promotions = await prisma.promotion.findMany();
     res.status(200).json(promotions);
  }catch(error){
     res.status(500).json({error: error.message});
  }
}

const promoteEvent = async (req, res) => {
    try{
        const event_id = Number(req.body.eventId);
        const days = Number(req.body.timespan);
        const Promotion_id = Number(req.body.PromotionId);
        const timespan = days * 24 * 60 * 60 * 1000;
        const credentials = await prisma.credentials.findFirstOrThrow({where: {login: req.username},select:{id:true}});
        const user_id = await prisma.user.findFirstOrThrow({where: {Credentials_id: credentials.id},select:{id:true}});
        const event = await prisma.event.findFirstOrThrow({where: {id: event_id}});
        if(event.User_id !== user_id.id){
            return res.status(401).json({error: "You are not the owner of this event!"});
        }
        const is_promoted = await prisma.event_promotion.findFirst({ where: {Event_id: event_id} });
        if(is_promoted && is_promoted.time_end > new Date()){
            return res.status(400).json({error: "This event is already promoted!"});
        }else if(is_promoted && is_promoted.time_end < new Date()){
        const updated = await prisma.event_promotion.update({ where: {id: event_id},
            data: {timespan: timespan, time_end: new Date(new Date().getTime() + timespan)} });
            return res.status(200).json(updated);
        }
        const promoted = await prisma.event_promotion.create({
        data: { timespan: days.toString(), time_end: new Date(new Date().getTime() + timespan),
            promotion: {connect: {id: Promotion_id}}, event: {connect: {id: event_id}} }
        });
        res.status(200).json(promoted);
    }catch(error){
        res.status(500).json({error: error.message});
        console.log(error);
    }
};

const createOpinion = async (req, res) => {
    try{
        const event_id = Number(req.body.eventId);
        const credentials = await prisma.credentials.findFirstOrThrow({where: {login: req.username},select:{id:true}});
        const user_id = await prisma.user.findFirstOrThrow({where: {Credentials_id: credentials.id},select:{id:true}});
        const description = req.body.description;
        const rating = Number(req.body.rating);
        const event = await prisma.event.findFirstOrThrow({where: {id: event_id}});
        const opinionExists = await prisma.opinion.findFirst({
        where: {User_id: user_id.id, Event_id: event_id}
        })
        if(opinionExists){
        return res.status(400).json({error: "You have already given an opinion to this event!"});
        }
        const opinion = await prisma.opinion.create({
        data: { description, rating, created_at: new Date(), status: "active",
            event: {connect: {id: event_id}}, user: {connect: {id: user_id.id}} }
        })
        res.status(200).json(opinion)
    }catch(error){
        console.log(error);
        res.status(500).json({error: "Couldn't add opinion!"});
    }
};

const reportEvent = async (req, res) => {
    try{
        const event_id = Number(req.body.eventId);
        const credentials = await prisma.credentials.findFirstOrThrow({where: {login: req.username}, select: {id: true}});
        const user_id = await prisma.user.findFirstOrThrow({where: {Credentials_id: credentials.id}, select: {id: true}});
        const description = req.body.description;
        const existingReport = await prisma.report_event.findFirst({
            where: {  Event_id: event_id, User_id: user_id.id, status: {not: 'closed'} } });
        if (existingReport) {
            return res.status(201).json({error: "You have already posted a report for this event and it is not closed."});
        }
        const event = await prisma.event.findFirstOrThrow({where: {id: event_id}});
        if(event.User_id === user_id.id){ return res.status(202).json({error: "You cannot report your own event."}); }
        const report = await prisma.report_event.create({
        data: { description, status: "active", event: {connect: {id: event_id}},
        user_report_event_User_idTouser: {connect: {id: event.User_id}} } });
        res.status(200).json(report);
    }catch(error){
        console.log(error);
        res.status(500).json({error: "Something went wrong!"});
    }
};

const reportOpinion = async (req, res) => {
    try{
        const opinion_id = Number(req.body.opinionId);
        const credentials = await prisma.credentials.findFirstOrThrow({where: {login: req.username}, select: {id: true}});
        const user_id = await prisma.user.findFirstOrThrow({where: {Credentials_id: credentials.id}, select: {id: true}});
        const description = req.body.description;
        const existingReport = await prisma.report_opinion.findFirst({
            where: { Opinion_id: opinion_id, User_id: user_id.id, status: {not: 'closed'} } });
        if (existingReport) {
            return res.status(201).json({error: "You have already posted a report for this opinion and it is not closed."});
        }
        const opinion = await prisma.opinion.findFirstOrThrow({where: {id: opinion_id}});
        if(opinion.User_id === user_id.id){ return res.status(202).json({error: "You cannot report your own opinion."}); }
        const report = await prisma.report_opinion.create({
        data: { description, status: "active", opinion: {connect: {id: opinion_id}},
        user_report_opinion_User_idTouser: {connect: {id: opinion.User_id}} } });
        res.status(200).json(report);
    }catch(error){
        console.log(error);
        res.status(500).json({error: "Something went wrong!"});
    }
};

/*
    if(!country || country == ""){
      console.log("halo undefined")
      const user_id = await prisma.credentials.findFirst({where: {login: req.username}, select: {id: true}});
      const user = await prisma.user.findFirst(
        {where: {
          Credentials_id: user_id.id
        }, 
        select: {
          city: {select: {name: true}},
          state: {select: {name: true}},
          country: {select: {name: true}}
        }
      });
      location_condition = {
        country: {name: {contains: user.country.name || undefined}},
        state: {name: {contains: user.state.name || undefined}},
        city: {name: {contains: user.city.name || undefined}}
      };
      const first_event = await prisma.event.findFirst({
        where: {
          User_id: user_id.id
        },
        select: {
          city: {name: true},
          state: {name: true},
          country: {name: true}
        }
      });
    }*/

const filterEvents = async (req, res) => {
    try{
    const { search, tags, ticket_cost, country, state, city, startDate, endDate, free } = req.query[0];
    const categoryId = req.query[0].categoryId ? req.query[0].categoryId.map(Number) : [];
    const topicId = req.query[0].topicId ? req.query[0].topicId.map(Number) : [];
    let location_condition = {
      country: {name: {contains: country || undefined}},
      state: {name: {contains: state || undefined}},
      city: {name: {contains: city || undefined}}
    };
    let date_condition = {event_date: {some:{}}};
    let sDate = new Date();
    let eDate = new Date();
    if (startDate && endDate) {
      date_condition = { event_date: { some: { date: { gte: new Date(startDate), lte: new Date(endDate) } } } };
      sDate = new Date(startDate);
      eDate = new Date(endDate);
    } else if (startDate) {
      date_condition = { event_date: { some: { date: { gte: new Date(startDate) } } } };
      sDate = new Date(startDate);
    } else if (endDate) {
      date_condition = { event_date: { some: { date: { lte: new Date(endDate) } } } };
      eDate = new Date(endDate);
    }
    else{
      date_condition = {event_date: {some:{date: {gte: new Date()}}}};
    }

    let free_condition = {ticket_cost: {gte: "0"}};
    if(free === "true"){ free_condition = {ticket_cost: {equals: "0"}};}
    let tags_condition = [];
    if (tags) {
      const all_tags = tags.split(",");
      all_tags.forEach(element => { tags_condition.push({tags: { contains: element }}); });
    } else { tags_condition = [{ tags: { contains: '' } }]; }

    const search_events = await prisma.event.findMany({
      where: {
      name: { contains: search || undefined },
      OR: tags_condition,
      AND: [
        free_condition,
        date_condition,
        location_condition
      ]
      },
      select: {
      id: true,
      User_id: true,
      name: true,
      status: true,
      tags: true,
      ticket_cost: true,
      description: true,
      country: { select: { name: true } },
      state: { select: { country: { select: { name: true } }, name: true } },
      city: { select: { state: { select: { name: true } }, name: true } },
      event_image: { select: { image_path: true } },
      event_date: { select: { date: true }, orderBy: { date: 'asc' }, take: 1, where: { date: { gte: sDate } } },
      event_promotion: { select: { promotion: { select: { name: true, cost: true } }, time_end: true } }
      }
    });
    
    let filtered_events = [];
    let topic_events = []
    let category_topic_events = []
    if(categoryId[0]){
      category_topic_events = await prisma.event_category.findMany({
        where:{ Category_id: {in: categoryId} },
        select:{ Event_id: true }
      })
    }
    if(topicId[0]){
      topic_events = await prisma.event_topic.findMany({
        where:{ Topic_id: {in:topicId} },
        select:{ Event_id:true }
      })
      if(category_topic_events.length > 0 || (categoryId || topicId)){
        const topic_events_ids = topic_events.map(element=>element.Event_id);
        category_topic_events = category_topic_events.filter(element=>topic_events_ids.includes(element.Event_id))
      }
      else {
        category_topic_events = topic_events;
      }
    }
    if(category_topic_events.length > 0 || (categoryId[0] || topicId[0])){
      category_topic_events = category_topic_events.map(element=>element.Event_id);
      filtered_events = search_events.filter(element=>category_topic_events.includes(element.id));
    }
    else{
      filtered_events = search_events;
    }

    averageRatings = await prisma.opinion.groupBy({
      by: ['Event_id'],
      _avg: { rating: true }
    });

    averageRatings = averageRatings.reduce((acc, curr) => {
      acc[curr.Event_id] = curr._avg.rating;
      return acc;
    }, {});

    filtered_events = filtered_events.map(event => {
      event.averageRating = averageRatings[event.id];
      return event;
    });

    filtered_events.reduce((acc, curr) => {
      if (!Array.isArray(acc)) acc = [];
      if(sDate > eDate || sDate == eDate){
        if(curr.event_date[0].date >= sDate){
          acc.push(curr);
        }
      }
      if(sDate < eDate){
        if(curr.event_date[0].date >= sDate && curr.event_date[0].date <= eDate){
          acc.push(curr);
        }
      }
      return acc;
    }, {});
    filtered_events = filtered_events.sort((a, b) => {
      const costA = a.event_promotion[0]?.promotion?.cost ?? -Infinity;
      const costB = b.event_promotion[0]?.promotion?.cost ?? -Infinity;
      return costB - costA;
    });
    res.status(200).json(filtered_events);  
  }catch(error){
    console.log(error)
    res.status(500).json({ error: "Something went Wrong !!!!" });
  }
};

const getEventFromId = async (req, res) => {
    try{
    const eventId = Number(req.params.id);
    const credentials = await prisma.credentials.findFirst({where: {login: req.username}, select: {id: true}});
    const user = await prisma.user.findFirst({where: {Credentials_id: credentials.id}, select: {id: true}});
    const allDates = await prisma.event_date.findMany({
      where: { Event_id: eventId },
      select: { id: true }
    });
    const event = await prisma.event.findFirst({
      where: { id: eventId },
      include: {
      event_date: {
        select: { date: true, id: true },
        orderBy: { date: 'asc' }
      },
      event_image: { select: { image_path: true } },
      city: { select: { name: true } },
      state: { select: { name: true } },
      country: { select: { name: true } },
      event_category: { select :{category: {select: {name: true}}}},
      event_topic: { select: {topic: {select: {name: true}}}},
      user: { select: { name: true, id: true } },
      event_promotion: {
        select: {
          promotion: {
            select: {
              name: true,
              cost: true
              }
            },
            time_end: true
          }
        }
      }
    });
    const averageRating = await prisma.opinion.aggregate({
      where: { Event_id: eventId },
      _avg: { rating: true }
    });
    const averageRatingValue = averageRating._avg.rating;
    event.averageRating = averageRatingValue;
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }
    const attendanceForDateCount = await prisma.saved_event.groupBy({
      by: ['Event_Dates_id', 'status'],
      where: { Event_Dates_id: { in: allDates.map(date => date.id) } },
      _count: { status: true }
    });
    const attendanceForDate = attendanceForDateCount.map(curr => ({
      event_dates_id: curr.Event_Dates_id,
      status: curr.status,
      _count: curr._count.status
    }));
    event.attendanceForDate = attendanceForDate;
    console.log(attendanceForDate);
    console.log(attendanceForDateCount);
    const attendance = await prisma.saved_event.groupBy({
      by: ['status'],
      where: { Event_Dates_id: { in: allDates.map(date=>date.id)} },
      _count: {
        status: true
      }
    });
    const attendanceSummary = attendance.reduce((acc, curr) => {
      acc[curr.status] = curr._count.status;
      return acc;
    }, {});
    event.attendance = attendanceSummary;
    if(event.user.id === user.id){
      event.isOwner = true;
    }else{
      event.isOwner = false;
    }
    res.status(200).json({ event });
  }catch(error){
    console.log(error);
    res.status(500).json({error: "Something went wrong!"});
  }
};

const deleteOpinion = async (req, res) => {
    try{
        const opinion_id = Number(req.body.opinionId);
        const credentials = await prisma.credentials.findFirstOrThrow({where: {login: req.username}, select: {id: true}});
        const user = await prisma.user.findFirstOrThrow({where: {Credentials_id: credentials.id}, select: {id: true}});
        const opinion = await prisma.opinion.findFirstOrThrow({where: { id: opinion_id, User_id: user.id } });
        const deletedOpinion = await prisma.opinion.delete({ where: { id: opinion_id } });
        res.status(200).json(deletedOpinion);
    }catch(error){
        console.log(error);
        res.status(500).json({error: error.message});
    }
};

const getUserAttendance = async (req, res) => {
      try{
        const date = req.params.date;
        const credentials = await prisma.credentials.findFirstOrThrow({where: {login: req.username}, select: {id: true}});
        const userlogin = await prisma.user.findFirstOrThrow({where: {Credentials_id: credentials.id}, select: {id: true}});
        const attending = await prisma.saved_event.findMany({
          where:{ User_id: userlogin.id, status: "Attending", event_date:{date: {gte: date}} },
          select:{event_date:{select:{date:true,Event_id:true}},status:true}
        })
        res.status(200).send(attending)
      }catch(error){
        console.log(error)
        res.status(500).json({message: error.message})
      }
    
};

const getUserInterested = async (req, res) => {
      try{
        const date = req.params.date;
        const credentials = await prisma.credentials.findFirstOrThrow({where: {login: req.username}, select: {id: true}});
        const userlogin = await prisma.user.findFirstOrThrow({where: {Credentials_id: credentials.id}, select: {id: true}});
        const interested = await prisma.saved_event.findMany({
          where:{ User_id: userlogin.id, status: "Interested", event_date:{date: {gte: date}} },
          select:{ event_date:{select:{date:true,Event_id:true}},status:true}
        })
        res.status(200).send(interested)
      }catch(error){
        res.status(500).json({message: error.message})
      }
};

module.exports = { getUserAttendance, getUserInterested, deleteOpinion, getEventFromId, filterEvents, reportOpinion, reportEvent, createEvent, editEvent,getEventForEdit,cancelEvent,updateInterested,updateAttending, getPromotions, promoteEvent, createOpinion };