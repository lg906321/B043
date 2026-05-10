import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert
} from 'react-native';
import { mailApi } from '../services/mailApi';

const CURRENT_USER_ID = 1;

export default function MailListScreen({ navigation }) {
  const [mails, setMails] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      fetchInbox();
    });
    fetchInbox();
    return unsubscribe;
  }, [navigation]);

  const fetchInbox = async () => {
    try {
      setLoading(true);
      const response = await mailApi.getInbox(CURRENT_USER_ID);
      if (response.code === 200) {
        setMails(response.data || []);
      } else {
        Alert.alert('Error', response.message);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to load inbox');
    } finally {
      setLoading(false);
    }
  };

  const handleMailPress = (mail) => {
    navigation.navigate('MailDetail', { mail });
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const renderItem = ({ item }) => (
    <TouchableOpacity
      style={[styles.mailItem, !item.isRead && styles.unreadItem]}
      onPress={() => handleMailPress(item)}
    >
      <View style={styles.mailHeader}>
        {!item.isRead && <View style={styles.unreadDot} />}
        <Text style={[styles.title, !item.isRead && styles.unreadTitle]} numberOfLines={1}>
          {item.title}
        </Text>
        {item.hasAttachment && !item.isClaimed && (
          <Text style={styles.attachmentBadge}>🎁</Text>
        )}
      </View>
      <Text style={styles.sender}>发件人: {item.sender}</Text>
      <Text style={styles.preview} numberOfLines={2}>
        {item.content}
      </Text>
      <Text style={styles.date}>{formatDate(item.createdAt)}</Text>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>游戏邮件</Text>
        <TouchableOpacity onPress={fetchInbox} style={styles.refreshButton}>
          <Text style={styles.refreshText}>刷新</Text>
        </TouchableOpacity>
      </View>
      
      {mails.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>暂无邮件</Text>
        </View>
      ) : (
        <FlatList
          data={mails}
          renderItem={renderItem}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={styles.listContent}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#007AFF',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'white',
  },
  refreshButton: {
    padding: 8,
  },
  refreshText: {
    color: 'white',
    fontSize: 14,
  },
  listContent: {
    padding: 12,
  },
  mailItem: {
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  unreadItem: {
    backgroundColor: '#E8F4FD',
  },
  mailHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#007AFF',
    marginRight: 8,
  },
  title: {
    flex: 1,
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
  },
  unreadTitle: {
    fontWeight: 'bold',
    color: '#000',
  },
  attachmentBadge: {
    fontSize: 16,
    marginLeft: 8,
  },
  sender: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  preview: {
    fontSize: 14,
    color: '#555',
    lineHeight: 20,
    marginBottom: 8,
  },
  date: {
    fontSize: 12,
    color: '#999',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
    color: '#999',
  },
});
